from typing import List, Dict

import yaml


RULE_ID = 'EXCESSIVE_PERMISSIONS'


def run_excessive_permissions_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  # Textual detection of write-all
  for idx, line in enumerate(lines):
    if line.lstrip().startswith('permissions:') and 'write-all' in line:
      findings.append(
        {
          'ruleId': RULE_ID,
          'severity': 'HIGH',
          'title': 'Workflow uses write-all permissions',
          'description': (
            'The workflow explicitly requests `permissions: write-all`, granting the '
            'GITHUB_TOKEN broad write access across the repository.'
          ),
          'line': idx + 1,
          'file': file_path,
          'remediation': (
            'Replace `permissions: write-all` with a minimal set of required permissions, '
            'e.g. `permissions: { contents: read }`, at the workflow or job level.'
          ),
        }
      )

  try:
    doc = yaml.safe_load(content)
  except yaml.YAMLError:
    return findings

  if isinstance(doc, dict) and 'permissions' not in doc:
    findings.append(
      {
        'ruleId': RULE_ID,
        'severity': 'MEDIUM',
        'title': 'Workflow does not define explicit GITHUB_TOKEN permissions',
        'description': (
          'This workflow relies on the default GITHUB_TOKEN permissions, which may grant '
          'more access than necessary.'
        ),
        'line': 1,
        'file': file_path,
        'remediation': (
          'Add an explicit `permissions:` block at the workflow level specifying the '
          'minimal read/write permissions required for this workflow.'
        ),
      }
    )

  return findings

