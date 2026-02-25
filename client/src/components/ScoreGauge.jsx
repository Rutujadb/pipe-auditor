import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';

export function ScoreGauge({ score }) {
  const safeScore = typeof score === 'number' ? score : 0;

  let color = '#22c55e'; // green
  if (safeScore <= 40) color = '#ef4444'; // red
  else if (safeScore <= 70) color = '#f97316'; // orange

  const data = [
    {
      name: 'Score',
      value: safeScore,
      fill: color,
    },
  ];

  return (
    <div className="card h-full">
      <div className="mb-3 text-sm font-semibold text-gray-700">Overall Security Score</div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            barSize={16}
            data={data}
            startAngle={180}
            endAngle={0}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background
              clockWise
              dataKey="value"
              cornerRadius={10}
              fill={color}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 text-center">
        <div className="text-3xl font-bold text-gray-900">{safeScore}</div>
        <div className="text-xs text-gray-500">Score out of 100</div>
      </div>
    </div>
  );
}

