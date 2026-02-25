const DOC_LINKS = {
  HARDCODED_SECRETS:
    'https://docs.github.com/actions/security-guides/using-secrets-in-github-actions',
  UNPINNED_ACTIONS:
    'https://docs.github.com/actions/security-guides/security-hardening-for-github-actions#using-third-party-actions',
  EXCESSIVE_PERMISSIONS:
    'https://docs.github.com/actions/security-guides/automatic-token-authentication#modifying-the-permissions-for-the-github_token',
  PULL_REQUEST_TARGET_RISK:
    'https://docs.github.com/actions/security-guides/security-hardening-for-github-actions#using-workflow_run-events',
  SCRIPT_INJECTION:
    'https://docs.github.com/actions/security-guides/security-hardening-for-github-actions#understanding-the-risk-of-script-injections',
  THIRD_PARTY_ACTION_RISK:
    'https://docs.github.com/actions/security-guides/security-hardening-for-github-actions#using-third-party-actions',
  ARTIFACT_INTEGRITY:
    'https://docs.github.com/actions/using-workflows/storing-workflow-data-as-artifacts',
  SELF_HOSTED_RUNNER:
    'https://docs.github.com/actions/hosting-your-own-runners/about-self-hosted-runners',
};

function severityClass(sev) {
  switch (sev) {
    case 'CRITICAL':
      return 'badge-critical';
    case 'HIGH':
      return 'badge-high';
    case 'MEDIUM':
      return 'badge-medium';
    case 'LOW':
      return 'badge-low';
    default:
      return 'badge';
  }
}

export function FindingsList({ findings }) {
  if (!findings || findings.length === 0) {
    return (
      <div className="card">
        <div className="text-sm font-semibold text-gray-700 mb-2">Findings</div>
        <div className="text-xs text-gray-500">
          No findings detected in the scanned workflows.
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-gray-700">
          Findings ({findings.length})
        </div>
      </div>
      <div className="space-y-3">
        {findings.map((f, idx) => (
          <FindingCard key={`${f.ruleId}-${idx}-${f.file}-${f.line}`} finding={f} />
        ))}
      </div>
    </div>
  );
}

function FindingCard({ finding }) {
  const [open, setOpen] = useState(false);

  const docUrl = DOC_LINKS[finding.ruleId];

  return (
    <div className="border border-gray-100 rounded-md p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={severityClass(finding.severity)}>{finding.severity}</span>
            <span className="text-xs font-semibold text-gray-800">
              {finding.ruleId} — {finding.title}
            </span>
          </div>
          <div className="mt-1 text-xs text-gray-600">{finding.description}</div>
          <div className="mt-1 text-[11px] text-gray-500">
            {finding.file && <span className="mr-2">File: {finding.file}</span>}
            {finding.line && <span>Line: {finding.line}</span>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="text-xs font-semibold text-sf-blue hover:text-sf-blue-dark"
        >
          {open ? 'Hide remediation' : 'How to fix'}
        </button>
      </div>
      {open && (
        <div className="mt-2 border-t border-gray-100 pt-2">
          <div className="text-xs font-semibold text-gray-700 mb-1">
            Remediation guidance
          </div>
          <div className="text-xs text-gray-600 mb-2">{finding.remediation}</div>
          {renderSnippetForRule(finding.ruleId)}
          {docUrl && (
            <a
              href={docUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-[11px] text-sf-blue hover:text-sf-blue-dark"
            >
              View related GitHub security documentation
            </a>
          )}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';

function renderSnippetForRule(ruleId) {
  switch (ruleId) {
    case 'HARDCODED_SECRETS':
      return (
        <Snippet
          title="Example: Move secret into GitHub Actions secret"
          code={`env:
  MY_PASSWORD: \${{ secrets.MY_PASSWORD }}`}
        />
      );
    case 'UNPINNED_ACTIONS':
      return (
        <Snippet
          title="Example: Pin action to commit SHA"
          code={`- uses: actions/checkout@<commit-sha>
# Example: actions/checkout@f43a0e5...`}
        />
      );
    case 'EXCESSIVE_PERMISSIONS':
      return (
        <Snippet
          title="Example: Restrict GITHUB_TOKEN permissions"
          code={`permissions:
  contents: read
  pull-requests: write`}
        />
      );
    case 'PULL_REQUEST_TARGET_RISK':
      return (
        <Snippet
          title="Example: Use pull_request instead of pull_request_target"
          code={`on:
  pull_request:
    types: [opened, synchronize]`}
        />
      );
    case 'SCRIPT_INJECTION':
      return (
        <Snippet
          title="Example: Avoid direct github.event interpolation"
          code={`run: |
  SAFE_VALUE="\${{ github.event.inputs.safe_option }}"
  ./script.sh "$SAFE_VALUE"`}
        />
      );
    case 'THIRD_PARTY_ACTION_RISK':
      return (
        <Snippet
          title="Example: Pin third-party action"
          code={`- uses: vendor/action@<commit-sha>
# After reviewing the action source code`}
        />
      );
    case 'ARTIFACT_INTEGRITY':
      return (
        <Snippet
          title="Example: Verify checksum before upload"
          code={`run: |
  sha256sum build.tar.gz > build.tar.gz.sha256
  cat build.tar.gz.sha256`}
        />
      );
    case 'SELF_HOSTED_RUNNER':
      return (
        <Snippet
          title="Example: Prefer GitHub-hosted runner"
          code={`runs-on: ubuntu-latest`}
        />
      );
    default:
      return null;
  }
}

function Snippet({ title, code }) {
  return (
    <div className="mt-1">
      <div className="text-[11px] font-semibold text-gray-700 mb-1">{title}</div>
      <pre className="overflow-x-auto rounded-md bg-gray-900 p-2 text-[11px] leading-snug text-gray-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

