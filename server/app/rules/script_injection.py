from typing import List, Dict


RULE_ID = 'SCRIPT_INJECTION'


def run_script_injection_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  in_run_block = False
  base_indent = 0

  for idx, line in enumerate(lines):
    stripped = line.lstrip('\t ')
    indent = len(line) - len(stripped)

    if stripped.startswith('run:'):
      in_run_block = True
      base_indent = indent

      remainder = stripped[len('run:') :].strip()
      if remainder and 'github.event.' in remainder:
        findings.append(_make_finding(idx + 1, file_path))
      continue

    if in_run_block:
      if indent <= base_indent:
        in_run_block = False
      elif 'github.event.' in stripped:
        findings.append(_make_finding(idx + 1, file_path))

  return findings


def _make_finding(line: int, file_path: str) -> Dict:
  return {
    'ruleId': RULE_ID,
    'severity': 'HIGH',
    'title': 'Potential script injection from GitHub event payload',
    'description': (
      'This `run:` step interpolates values from `github.event.*`, which can contain '
      'untrusted user input and lead to command injection.'
    ),
    'line': line,
    'file': file_path,
    'remediation': (
      'Avoid using `github.event.*` directly in shell commands. Sanitize or whitelist '
      'allowed values, or move risky logic into a trusted action that validates inputs.'
    ),
  }

