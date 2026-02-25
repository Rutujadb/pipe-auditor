import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = {
  CRITICAL: '#ef4444',
  HIGH: '#f97316',
  MEDIUM: '#eab308',
  LOW: '#22c55e',
};

export function SeverityPie({ counts }) {
  const data = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
    .map(sev => ({
      name: sev,
      value: counts?.[sev] || 0,
    }))
    .filter(d => d.value > 0);

  return (
    <div className="card h-full">
      <div className="mb-3 text-sm font-semibold text-gray-700">Findings by Severity</div>
      {data.length === 0 ? (
        <div className="text-xs text-gray-500">No findings in this scan.</div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={40}
                outerRadius={70}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map(entry => (
                  <Cell key={entry.name} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

