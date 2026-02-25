from typing import List, Dict

import httpx
from fastapi import HTTPException, status

from .security import decrypt_token


GITHUB_API_BASE = 'https://api.github.com'


async def _get_token(encrypted_token: str) -> str:
  try:
    token = decrypt_token(encrypted_token)
  except ValueError:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid session token')
  if not token:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Missing GitHub token')
  return token


async def fetch_workflow_files(encrypted_token: str, owner: str, repo: str) -> List[Dict[str, str]]:
  token = await _get_token(encrypted_token)

  headers = {
    'Authorization': f'token {token}',
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'cicd-pipeline-security-auditor',
  }

  async with httpx.AsyncClient(base_url=GITHUB_API_BASE, headers=headers, timeout=20.0) as client:
    try:
      resp = await client.get(f'/repos/{owner}/{repo}/contents/.github/workflows')
    except httpx.RequestError:
      raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail='GitHub API error')

    if resp.status_code == 404:
      return []
    if resp.status_code >= 400:
      raise HTTPException(
        status_code=resp.status_code,
        detail=f'GitHub API error: {resp.text}',
      )

    items = resp.json()
    if not isinstance(items, list):
      return []

    yaml_files = [
      item
      for item in items
      if item.get('type') == 'file'
      and isinstance(item.get('name'), str)
      and (item['name'].endswith('.yml') or item['name'].endswith('.yaml'))
    ]

    workflows: List[Dict[str, str]] = []

    for file in yaml_files:
      download_url = file.get('download_url')
      if not download_url:
        # Fallback to contents API with raw accept header
        file_resp = await client.get(
          f"/repos/{owner}/{repo}/contents/{file['path']}",
          headers={**headers, 'Accept': 'application/vnd.github.v3.raw'},
        )
        if file_resp.status_code >= 400:
          continue
        content = file_resp.text
      else:
        file_resp = await client.get(download_url)
        if file_resp.status_code >= 400:
          continue
        content = file_resp.text

      workflows.append(
        {
          'path': file['path'],
          'name': file['name'],
          'content': content,
        }
      )

    return workflows

