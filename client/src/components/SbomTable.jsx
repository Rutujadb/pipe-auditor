import { exportSbomCsv } from '../utils/csv.js';

export function SbomTable({ sbom, repo }) {
  const hasData = sbom && sbom.length > 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-gray-700">SBOM-lite (Actions Used)</div>
        {hasData && (
          <button
            type="button"
            onClick={() => exportSbomCsv(sbom, repo)}
            className="text-xs font-semibold text-sf-blue hover:text-sf-blue-dark"
          >
            Export CSV
          </button>
        )}
      </div>
      {!hasData ? (
        <div className="text-xs text-gray-500">
          No `uses:` statements detected in the scanned workflows.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] text-gray-500">
                <th className="px-2 py-1">Action</th>
                <th className="px-2 py-1">Version / SHA</th>
                <th className="px-2 py-1">Pinned?</th>
                <th className="px-2 py-1">Risk</th>
                <th className="px-2 py-1">Files</th>
              </tr>
            </thead>
            <tbody>
              {sbom.map((e, idx) => (
                <tr key={`${e.action}-${e.version}-${idx}`} className="border-b border-gray-50">
                  <td className="px-2 py-1 font-mono text-[11px] text-gray-800">
                    {e.action}
                  </td>
                  <td className="px-2 py-1 font-mono text-[11px] text-gray-700">
                    {e.version}
                  </td>
                  <td className="px-2 py-1 text-[11px]">
                    {e.pinned ? (
                      <span className="badge-low">Pinned</span>
                    ) : (
                      <span className="badge-medium">Not pinned</span>
                    )}
                  </td>
                  <td className="px-2 py-1 text-[11px]">
                    <span
                      className={
                        e.riskLevel === 'HIGH'
                          ? 'badge-high'
                          : e.riskLevel === 'MEDIUM'
                          ? 'badge-medium'
                          : 'badge-low'
                      }
                    >
                      {e.riskLevel}
                    </span>
                  </td>
                  <td className="px-2 py-1 text-[11px] text-gray-500">{e.file}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

