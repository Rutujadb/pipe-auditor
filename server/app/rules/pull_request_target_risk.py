from typing import List, Dict

import yaml


RULE_ID = 'PULL_REQUEST_TARGET_RISK'


def run_pull_request_target_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  has_pr_target = False

  try:
    doc = yaml.safe_load(content)
    if isinstance(doc, dict) and 'on' in doc:
      on_val = doc['on']
      if isinstance(on_val, str):
        has_pr_target = on_val == 'pull_request_target'
      elif isinstance(on_val, list):
        has_pr_target = 'pull_request_target' in on_val
      elif isinstance(on_val, dict):
        has_pr_target = 'pull_request_target' in on_val
  except yaml.YAMLError:
    has_pr_target = 'on: pull_request_target' in content

  if not has_pr_target:
    return findings

  lines = content.splitlines()
  checkout_prefix = 'uses: actions/checkout@'

  risk_line = None

  for idx, line in enumerate(lines):
    if checkout_prefix in line.strip():
      # Look ahead for PR ref usage
      for j in range(idx, min(idx + 6, len(lines))):
        if 'github.event.pull_request.' in lines[j]:
          risk_line = idx + 1
          break
    if risk_line is not None:
      break

  if risk_line is not None:
    findings.append(
      {
        'ruleId': RULE_ID,
        'severity': 'CRITICAL',
        'title': 'pull_request_target used to check out untrusted PR code',
        'description': (
          'The `pull_request_target` event is used while checking out PR code, which can '
          'grant elevated privileges to untrusted contributions.'
        ),
        'line': risk_line,
        'file': file_path,
        'remediation': (
          'Avoid using `pull_request_target` to run code from the PR. Prefer `pull_request` '
          'for untrusted code, or restrict `pull_request_target` workflows to trusted '
          'operations only.'
        ),
      }
    )

  return findings

