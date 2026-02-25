import { useState } from 'react';
import { ScoreGauge } from '../components/ScoreGauge.jsx';
import { SeverityPie } from '../components/SeverityPie.jsx';
import { FindingsList } from '../components/FindingsList.jsx';
import { SbomTable } from '../components/SbomTable.jsx';
import { exportScanPdf } from '../utils/pdf.js';

export function DashboardPage({ api, user }) {
  const [repo, setRepo] = useState('');
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!repo.trim()) {
      setError('Please enter a GitHub repository (owner/repo or URL).');
      return;
    }
    setLoading(true);
    setScan(null);
    try {
      const res = await api.post(
        '/api/scan',
        { repo },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      setScan(res.data);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        (err.response?.status === 401
          ? 'Authentication required. Please log in with GitHub.'
          : 'Failed to run scan. Please try again.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const disabled = loading;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="card mb-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              GitHub repository
            </label>
            <input
              type="text"
              value={repo}
              onChange={e => setRepo(e.target.value)}
              placeholder="owner/repo or https://github.com/owner/repo"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-sf-blue focus:outline-none focus:ring-1 focus:ring-sf-blue"
            />
            <p className="mt-1 text-[11px] text-gray-500">
              Only `github.com` repositories are allowed. The tool scans `.github/workflows/*.yml`
              in the target repo.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:w-48">
            <button type="submit" className="btn-primary" disabled={disabled}>
              {loading ? 'Scanning…' : 'Run Security Scan'}
            </button>
            <button
              type="button"
              className="rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              disabled={!scan}
              onClick={() => exportScanPdf({ scan, user })}
            >
              Export PDF Report
            </button>
          </div>
        </form>
        {error && <div className="mt-2 text-xs text-red-600">{error}</div>}
      </div>

      {loading && (
        <div className="grid gap-4 md:grid-cols-3 mb-4">
          <div className="card h-56">
            <div className="skeleton h-full w-full" />
          </div>
          <div className="card h-56">
            <div className="skeleton h-full w-full" />
          </div>
          <div className="card h-56">
            <div className="skeleton h-full w-full" />
          </div>
        </div>
      )}

      {scan && (
        <>
          <div className="grid gap-4 md:grid-cols-3 mb-4">
            <ScoreGauge score={scan.score} />
            <SeverityPie counts={scan.severityCounts} />
            <div className="card">
              <div className="text-sm font-semibold text-gray-700 mb-3">Scan Summary</div>
              <ul className="space-y-1 text-xs text-gray-700">
                <li>
                  <span className="font-semibold">Repository:</span> {scan.repo}
                </li>
                <li>
                  <span className="font-semibold">Workflows scanned:</span>{' '}
                  {scan.workflowsCount}
                </li>
                <li>
                  <span className="font-semibold">Findings:</span>{' '}
                  {scan.findings?.length || 0}
                </li>
                <li className="mt-1 text-gray-600">
                  <span className="font-semibold">By severity:</span>{' '}
                  CRITICAL {scan.severityCounts?.CRITICAL || 0}, HIGH{' '}
                  {scan.severityCounts?.HIGH || 0}, MEDIUM{' '}
                  {scan.severityCounts?.MEDIUM || 0}, LOW{' '}
                  {scan.severityCounts?.LOW || 0}
                </li>
              </ul>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 mb-4">
            <div className="md:col-span-2">
              <FindingsList findings={scan.findings} />
            </div>
            <SbomTable sbom={scan.sbom} repo={scan.repo} />
          </div>
        </>
      )}

      {!loading && !scan && !error && (
        <div className="text-xs text-gray-500">
          Run a scan to see security findings, SBOM-lite, and PDF export options.
        </div>
      )}
    </div>
  );
}

