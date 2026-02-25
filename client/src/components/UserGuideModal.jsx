export function UserGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4">
      <div className="max-w-xl w-full rounded-xl bg-white shadow-2xl border border-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-sf-blue">
              Pipe Auditor
            </div>
            <h2 className="text-sm font-semibold text-gray-900">User Guide</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition"
            aria-label="Close guide"
          >
            ✕
          </button>
        </div>
        <div className="px-5 py-4 text-xs text-gray-700 space-y-3 max-h-[70vh] overflow-y-auto">
          <p>
            Pipe Auditor helps you review the security posture of your GitHub Actions pipelines
            by scanning workflow files under <code>.github/workflows/</code> for common
            misconfigurations and risky patterns.
          </p>
          <ol className="list-decimal list-inside space-y-1.5">
            <li>
              <span className="font-semibold">Authenticate with GitHub.</span> Click{' '}
              <span className="font-semibold">Login with GitHub</span> in the header and approve
              the OAuth request. Pipe Auditor uses your token only in memory to read workflow
              files and never stores it in the scans database.
            </li>
            <li>
              <span className="font-semibold">Choose a repository.</span> On the Scanner page,
              enter the repository as <code>owner/repo</code> or a full{' '}
              <code>https://github.com/owner/repo</code> URL. Only <code>github.com</code>{' '}
              repositories are accepted.
            </li>
            <li>
              <span className="font-semibold">Run a scan.</span> Click{' '}
              <span className="font-semibold">Run Security Scan</span>. Pipe Auditor fetches all
              workflow YAML files, runs the rule engine, and computes a 0–100 security score
              based on finding severities.
            </li>
            <li>
              <span className="font-semibold">Review the dashboard.</span> Use the score gauge,
              severity pie chart, and summary card to get a quick view of overall risk. Lower
              scores (red) indicate critical misconfigurations that should be addressed first.
            </li>
            <li>
              <span className="font-semibold">Drill into findings.</span> Each finding card shows
              severity, rule ID, file, and line number. Expand{' '}
              <span className="font-semibold">&quot;How to fix&quot;</span> for concrete YAML
              snippets and links to GitHub security documentation.
            </li>
            <li>
              <span className="font-semibold">Review SBOM-lite.</span> The SBOM-lite table
              summarizes all <code>uses:</code> actions, including version/SHA, pinning status,
              and risk level. Use <span className="font-semibold">Export CSV</span> to share with
              your team or import into other tools.
            </li>
            <li>
              <span className="font-semibold">Export a PDF report.</span> Use the{' '}
              <span className="font-semibold">Export PDF Report</span> button on the Scanner page
              to generate an executive-ready report with scores, findings, and a remediation
              checklist.
            </li>
            <li>
              <span className="font-semibold">Track improvements over time.</span> Visit the{' '}
              <span className="font-semibold">Scan History</span> tab to see historical scans,
              score trends over time, and recent scan summaries for each repository.
            </li>
          </ol>
          <p>
            For best results, re-run Pipe Auditor after workflow changes, pin third‑party actions
            to SHAs, lock down <code>GITHUB_TOKEN</code> permissions, and avoid executing
            untrusted input directly in <code>run:</code> steps.
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

