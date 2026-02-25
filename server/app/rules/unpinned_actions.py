from typing import List, Dict
import re


RULE_ID = 'UNPINNED_ACTIONS'


def run_unpinned_actions_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  uses_regex = re.compile(r'^\s*uses:\s*([^@]+)@([^\s#]+)')

  for idx, line in enumerate(lines):
    m = uses_regex.match(line)
    if not m:
      continue
    action_ref = m.group(1).strip()
    version = m.group(2).strip()

    if version.lower() in ('main', 'master'):
      findings.append(
        {
          'ruleId': RULE_ID,
          'severity': 'HIGH',
          'title': 'Action is not pinned to a specific version',
          'description': (
            f'The action `{action_ref}` is referenced using the mutable branch `{version}`, '
            'which can change unexpectedly and introduce malicious code.'
          ),
          'line': idx + 1,
          'file': file_path,
          'remediation': (
            'Pin actions to a specific commit SHA instead of `@main` or `@master`, '
            'for example: `uses: owner/action@<sha256>` and update them intentionally.'
          ),
        }
      )

  return findings

