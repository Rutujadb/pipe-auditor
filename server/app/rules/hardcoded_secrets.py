from typing import List, Dict


RULE_ID = 'HARDCODED_SECRETS'


def run_hardcoded_secrets_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  import re

  secret_pattern = re.compile(r'(password|passwd|token|api[_-]?key|secret)', re.IGNORECASE)

  for idx, line in enumerate(lines):
    trimmed = line.strip()
    if not trimmed or trimmed.startswith('#'):
      continue
    if ':' not in trimmed:
      continue
    if not secret_pattern.search(trimmed):
      continue
    if 'secrets.' in trimmed or '${{ secrets.' in trimmed:
      continue

    findings.append(
      {
        'ruleId': RULE_ID,
        'severity': 'CRITICAL',
        'title': 'Hardcoded secret in workflow',
        'description': (
          'This workflow appears to define a credential-like value directly in the YAML, '
          'which risks secret exposure in version control and logs.'
        ),
        'line': idx + 1,
        'file': file_path,
        'remediation': (
          'Move this value into GitHub Actions Secrets and reference it using '
          '`${{ secrets.MY_SECRET }}` within `env:` or step configuration.'
        ),
      }
    )

  return findings

