from typing import List, Dict
import re


RULE_ID = 'THIRD_PARTY_ACTION_RISK'


def run_third_party_action_risk_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  uses_regex = re.compile(r'^\s*uses:\s*([^@]+)@([^\s#]+)')

  for idx, line in enumerate(lines):
    m = uses_regex.match(line)
    if not m:
      continue

    action_ref = m.group(1).strip()
    version = m.group(2).strip()
    owner = action_ref.split('/')[0]
    is_official = owner in ('actions', 'github')
    is_sha = bool(re.fullmatch(r'[0-9a-fA-F]{40}', version))

    if not is_official and not is_sha:
      findings.append(
        {
          'ruleId': RULE_ID,
          'severity': 'HIGH',
          'title': 'Third-party action not pinned to commit SHA',
          'description': (
            f'The third-party action `{action_ref}` is not pinned to a specific commit SHA, '
            'which can allow upstream changes or compromise to impact your pipeline.'
          ),
          'line': idx + 1,
          'file': file_path,
          'remediation': (
            'Pin third-party actions to a specific commit SHA and review the action code before '
            'use. Example: `uses: owner/action@<commit-sha>`.'
          ),
        }
      )

  return findings

