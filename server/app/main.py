from datetime import datetime
import json
from typing import Any, Dict, Optional

from fastapi import FastAPI, Request, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from starlette.middleware.sessions import SessionMiddleware
from pydantic import BaseModel

from .config import (
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  FRONTEND_ORIGIN,
  SESSION_SECRET,
)
from .db import init_db, insert_scan, get_scans, get_scan_by_id
from .rate_limit import check_rate_limit
from .scanner import scan_repository
from .security import encrypt_token

import httpx


class ScanRequest(BaseModel):
  repo: str


app = FastAPI(title='Pipe Auditor API')


app.add_middleware(
  CORSMiddleware,
  allow_origins=[FRONTEND_ORIGIN],
  allow_credentials=True,
  allow_methods=['*'],
  allow_headers=['*'],
)

app.add_middleware(
  SessionMiddleware,
  secret_key=SESSION_SECRET,
  session_cookie='cicd_sess',
  same_site='lax',
  https_only=False,
)


@app.on_event('startup')
def on_startup() -> None:
  init_db()


def get_current_user(request: Request) -> Dict[str, Any]:
  user = request.session.get('user')
  if not user:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Not authenticated')
  return user


def get_encrypted_token(request: Request) -> str:
  token = request.session.get('encrypted_token')
  if not token:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Authentication required')
  return token


@app.get('/health')
async def health() -> Dict[str, str]:
  return {'status': 'ok'}


@app.get('/api/me')
async def me(request: Request) -> JSONResponse:
  user = request.session.get('user')
  if not user:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Not authenticated')
  return JSONResponse({'user': user})


@app.get('/auth/github')
async def auth_github(request: Request) -> RedirectResponse:
  if not GITHUB_CLIENT_ID or not GITHUB_CLIENT_SECRET:
    raise HTTPException(
      status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
      detail='GitHub OAuth is not configured',
    )

  import secrets
  from urllib.parse import urlencode

  state = secrets.token_urlsafe(16)
  request.session['oauth_state'] = state

  params = {
    'client_id': GITHUB_CLIENT_ID,
    'redirect_uri': request.url_for('auth_github_callback'),
    'scope': 'read:user repo',
    'state': state,
  }
  url = f"https://github.com/login/oauth/authorize?{urlencode(params)}"
  return RedirectResponse(url)


@app.get('/auth/github/callback')
async def auth_github_callback(request: Request, code: Optional[str] = None, state: Optional[str] = None):
  if not code:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Missing code')

  expected_state = request.session.get('oauth_state')
  if not expected_state or state != expected_state:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid OAuth state')

  token_url = 'https://github.com/login/oauth/access_token'
  headers = {'Accept': 'application/json'}
  data = {
    'client_id': GITHUB_CLIENT_ID,
    'client_secret': GITHUB_CLIENT_SECRET,
    'code': code,
    'redirect_uri': str(request.url_for('auth_github_callback')),
  }

  async with httpx.AsyncClient(timeout=15.0) as client:
    resp = await client.post(token_url, headers=headers, data=data)

  if resp.status_code >= 400:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='OAuth token exchange failed')

  token_data = resp.json()
  access_token = token_data.get('access_token')
  if not access_token:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Missing access token')

  # Fetch user profile
  async with httpx.AsyncClient(
    base_url='https://api.github.com',
    headers={
      'Authorization': f'token {access_token}',
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'cicd-pipeline-security-auditor',
    },
    timeout=15.0,
  ) as client:
    user_resp = await client.get('/user')

  if user_resp.status_code >= 400:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Failed to fetch GitHub user')

  user_json = user_resp.json()

  user = {
    'id': str(user_json.get('id')),
    'username': user_json.get('login'),
    'displayName': user_json.get('name') or user_json.get('login'),
    'avatarUrl': user_json.get('avatar_url'),
  }

  request.session['user'] = user
  request.session['encrypted_token'] = encrypt_token(access_token)
  request.session.pop('oauth_state', None)

  return RedirectResponse(FRONTEND_ORIGIN or '/')


@app.post('/auth/logout')
async def logout(request: Request) -> JSONResponse:
  request.session.clear()
  return JSONResponse({'success': True})


@app.post('/api/scan')
async def api_scan(request: Request, body: ScanRequest, user: Dict[str, Any] = Depends(get_current_user)):
  # Rate limiting: 10 req/hr per user (fallback to IP)
  key = user.get('id') or (request.client.host if request.client else 'anonymous')
  check_rate_limit(str(key))

  encrypted_token = get_encrypted_token(request)

  result = await scan_repository(encrypted_token=encrypted_token, repo_input=body.repo)

  scanned_at = datetime.utcnow().isoformat() + 'Z'

  scan_id = insert_scan(
    repo=result['repo'],
    score=int(result['score']),
    critical=int(result['severityCounts']['CRITICAL']),
    high=int(result['severityCounts']['HIGH']),
    medium=int(result['severityCounts']['MEDIUM']),
    low=int(result['severityCounts']['LOW']),
    scanned_at=scanned_at,
    findings_json=json.dumps(result.get('findings') or []),
  )

  payload = {
    'scanId': scan_id,
    'scannedAt': scanned_at,
    **result,
  }
  return JSONResponse(payload)


@app.get('/api/history')
async def api_history(request: Request, repo: Optional[str] = None, user: Dict[str, Any] = Depends(get_current_user)):
  _ = user  # dependency ensures auth
  scans = get_scans(repo=repo)

  normalized = [
    {
      'id': s['id'],
      'repo': s['repo'],
      'score': s['score'],
      'critical': s['critical'],
      'high': s['high'],
      'medium': s['medium'],
      'low': s['low'],
      'scannedAt': s['scanned_at'],
    }
    for s in scans
  ]

  return JSONResponse({'scans': normalized})


@app.get('/api/history/{scan_id}')
async def api_history_detail(scan_id: int, user: Dict[str, Any] = Depends(get_current_user)):
  _ = user
  scan = get_scan_by_id(scan_id)
  if not scan:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Scan not found')

  try:
    findings = json.loads(scan.get('findings_json') or '[]')
  except json.JSONDecodeError:
    findings = []

  payload = {
    'id': scan['id'],
    'repo': scan['repo'],
    'score': scan['score'],
    'critical': scan['critical'],
    'high': scan['high'],
    'medium': scan['medium'],
    'low': scan['low'],
    'scannedAt': scan['scanned_at'],
    'findings': findings,
  }
  return JSONResponse(payload)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
  return JSONResponse(status_code=exc.status_code, content={'error': exc.detail})


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
  # Do not log tokens or sensitive data; log only message/type.
  print(f'Unexpected error: {type(exc).__name__}: {exc}')
  return JSONResponse(
    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    content={'error': 'Internal server error'},
  )

