import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function HistoryPage({ api }) {
  const [scans, setScans] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchScans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchScans(repo) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/history', {
        params: repo ? { repo } : {},
      });
      setScans(res.data.scans || []);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        (err.response?.status === 401
          ? 'Authentication required. Please log in with GitHub.'
          : 'Failed to load scan history.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const repos = Array.from(new Set(scans.map(s => s.repo)));

  const trendData = scans
    .filter(s => (selectedRepo ? s.repo === selectedRepo : true))
    .slice()
    .reverse()
    .map(s => ({
      name: new Date(s.scannedAt).toLocaleString(),
      score: s.score,
    }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="card mb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-800">Scan History</div>
            <p className="mt-1 text-xs text-gray-500">
              View previous scans and score trends over time for your repositories.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:w-80">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Filter by repository
            </label>
            <select
              value={selectedRepo}
              onChange={e => {
                const value = e.target.value;
                setSelectedRepo(value);
                fetchScans(value || undefined);
              }}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-sf-blue focus:outline-none focus:ring-1 focus:ring-sf-blue"
            >
              <option value="">All repositories</option>
              {repos.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && <div className="mt-2 text-xs text-red-600">{error}</div>}
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-4">
        <div className="md:col-span-2 card">
          <div className="mb-3 text-sm font-semibold text-gray-700">
            Score Trend Over Time
          </div>
          {loading ? (
            <div className="skeleton h-52 w-full" />
          ) : trendData.length === 0 ? (
            <div className="text-xs text-gray-500">
              No scans found yet. Run a scan from the Scanner tab.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#0070D2"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="card">
          <div className="mb-3 text-sm font-semibold text-gray-700">Recent Scans</div>
          {loading ? (
            <div className="space-y-2">
              <div className="skeleton h-6 w-full" />
              <div className="skeleton h-6 w-full" />
              <div className="skeleton h-6 w-full" />
            </div>
          ) : scans.length === 0 ? (
            <div className="text-xs text-gray-500">
              No scans recorded yet. Run your first scan to populate history.
            </div>
          ) : (
            <ul className="space-y-2 text-xs">
              {scans.slice(0, 8).map(s => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 border-b border-gray-100 pb-1 last:border-b-0"
                >
                  <div>
                    <div className="font-semibold text-gray-800">{s.repo}</div>
                    <div className="text-[11px] text-gray-500">
                      {new Date(s.scannedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">{s.score}</div>
                    <div className="text-[10px] text-gray-500">score</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

