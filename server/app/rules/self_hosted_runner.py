from typing import List, Dict
import re


RULE_ID = 'SELF_HOSTED_RUNNER'


def run_self_hosted_runner_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  runs_on_regex = re.compile(r'^\s*runs-on:\s*(.+)$')

  for idx, line in enumerate(lines):
    m = runs_on_regex.match(line)
    if not m:
      continue
    value = m.group(1)
    if 'self-hosted' in value:
      findings.append(
        {
          'ruleId': RULE_ID,
          'severity': 'HIGH',
          'title': 'Workflow uses self-hosted runner',
          'description': (
            'This workflow runs on a self-hosted runner, which can introduce additional '
            'security risks if the underlying host is not properly hardened and isolated.'
          ),
          'line': idx + 1,
          'file': file_path,
          'remediation': (
            'Review and harden self-hosted runners (patching, access control, isolation) or '
            'prefer GitHub-hosted runners when possible for untrusted workloads.'
          ),
        }
      )

  return findings

