import json
from typing import Dict, Any, List, Tuple

from fastapi import HTTPException, status

from .github_client import fetch_workflow_files
from .rules import run_all_rules


SEVERITY_WEIGHTS: Dict[str, int] = {
  'CRITICAL': -20,
  'HIGH': -10,
  'MEDIUM': -5,
  'LOW': -2,
}


def parse_repo_input(repo_input: str) -> Tuple[str, str]:
  if not repo_input or not isinstance(repo_input, str):
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST, detail='Repository is required'
    )

  trimmed = repo_input.strip()

  # Full URL
  if trimmed.lower().startswith(('http://', 'https://')):
    from urllib.parse import urlparse

    try:
      url = urlparse(trimmed)
    except ValueError:
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid repository URL'
      )
    if url.hostname != 'github.com':
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST, detail='Only github.com URLs are allowed'
      )
    parts = [p for p in (url.path or '').split('/') if p]
    if len(parts) < 2:
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail='Repository URL must be of the form https://github.com/owner/repo',
      )
    return parts[0], parts[1]

  # github.com/owner/repo without scheme
  if trimmed.startswith('github.com/'):
    parts = [p for p in trimmed.replace('github.com/', '', 1).split('/') if p]
    if len(parts) < 2:
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail='Repository must be of the form github.com/owner/repo',
      )
    return parts[0], parts[1]

  # owner/repo shorthand
  import re

  owner_repo_regex = re.compile(r'^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$')
  if not owner_repo_regex.fullmatch(trimmed):
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail='Repository must be of the form owner/repo or a github.com URL',
    )
  owner, repo = trimmed.split('/', 1)
  return owner, repo


async def scan_repository(encrypted_token: str, repo_input: str) -> Dict[str, Any]:
  owner, repo = parse_repo_input(repo_input)

  workflows = await fetch_workflow_files(encrypted_token, owner, repo)

  findings: List[Dict[str, Any]] = []
  sbom_entries: List[Dict[str, Any]] = []

  for wf in workflows:
    wf_findings = run_all_rules(content=wf['content'], file_path=wf['path'])
    findings.extend(wf_findings)
    sbom_entries.extend(_extract_sbom_from_workflow(wf))

  summary = _calculate_score(findings)

  return {
    'repo': f'{owner}/{repo}',
    'workflowsCount': len(workflows),
    'findings': findings,
    'sbom': _aggregate_sbom(sbom_entries),
    **summary,
  }


def _calculate_score(findings: List[Dict[str, Any]]) -> Dict[str, Any]:
  score = 100
  counts = {'CRITICAL': 0, 'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}

  for f in findings:
    sev = f.get('severity')
    if sev in counts:
      counts[sev] += 1
      score += SEVERITY_WEIGHTS.get(sev, 0)

  score = max(0, min(100, score))

  return {'score': score, 'severityCounts': counts}


def _extract_sbom_from_workflow(wf: Dict[str, Any]) -> List[Dict[str, Any]]:
  entries: List[Dict[str, Any]] = []
  lines = (wf.get('content') or '').splitlines()

  import re

  uses_regex = re.compile(r'^\s*uses:\s*([^@]+)@([^\s#]+)')

  for line in lines:
    m = uses_regex.match(line)
    if not m:
      continue
    action = m.group(1).strip()
    version = m.group(2).strip()

    import re as _re

    is_sha = bool(_re.fullmatch(r'[0-9a-fA-F]{40}', version))
    owner = action.split('/')[0]
    is_official = owner in ('actions', 'github')

    if not is_official and not is_sha:
      risk_level = 'HIGH'
    elif not is_sha:
      risk_level = 'MEDIUM'
    else:
      risk_level = 'LOW'

    entries.append(
      {
        'action': action,
        'version': version,
        'pinned': is_sha,
        'riskLevel': risk_level,
        'file': wf.get('path') or '',
      }
    )

  return entries


def _aggregate_sbom(entries: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
  by_key: Dict[str, Dict[str, Any]] = {}
  for e in entries:
    key = f"{e['action']}@{e['version']}"
    if key not in by_key:
      e_copy = dict(e)
      e_copy['count'] = 1
      by_key[key] = e_copy
    else:
      item = by_key[key]
      item['count'] = item.get('count', 1) + 1
      if e['file'] and e['file'] not in item.get('file', ''):
        item['file'] = f"{item.get('file','')}, {e['file']}".lstrip(', ')
  return list(by_key.values())

