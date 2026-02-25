from typing import List, Dict


RULE_ID = 'ARTIFACT_INTEGRITY'


def run_artifact_integrity_rule(*, content: str, file_path: str) -> List[Dict]:
  findings: List[Dict] = []
  lines = content.splitlines()

  has_upload_artifact = any('actions/upload-artifact@' in line for line in lines)
  if not has_upload_artifact:
    return findings

  has_integrity_check = any(
    key in content for key in ('sha256sum', 'gpg --verify', 'hashFiles(')
  )

  if not has_integrity_check:
    findings.append(
      {
        'ruleId': RULE_ID,
        'severity': 'MEDIUM',
        'title': 'Artifacts uploaded without integrity verification',
        'description': (
          'The workflow uploads artifacts but does not appear to verify their integrity, which '
          'can make tampering harder to detect.'
        ),
        'line': 1,
        'file': file_path,
        'remediation': (
          'Add checksum or signature verification (e.g. `sha256sum`, `gpg --verify`, or '
          '`hashFiles()`) before uploading or downloading artifacts to ensure integrity.'
        ),
      }
    )

  return findings

