from .hardcoded_secrets import run_hardcoded_secrets_rule
from .unpinned_actions import run_unpinned_actions_rule
from .excessive_permissions import run_excessive_permissions_rule
from .pull_request_target_risk import run_pull_request_target_rule
from .script_injection import run_script_injection_rule
from .third_party_action_risk import run_third_party_action_risk_rule
from .artifact_integrity import run_artifact_integrity_rule
from .self_hosted_runner import run_self_hosted_runner_rule


def run_all_rules(*, content: str, file_path: str):
  rules = [
    run_hardcoded_secrets_rule,
    run_unpinned_actions_rule,
    run_excessive_permissions_rule,
    run_pull_request_target_rule,
    run_script_injection_rule,
    run_third_party_action_risk_rule,
    run_artifact_integrity_rule,
    run_self_hosted_runner_rule,
  ]
  findings = []
  for rule in rules:
    findings.extend(rule(content=content, file_path=file_path) or [])
  return findings

