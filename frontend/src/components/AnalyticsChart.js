
"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// Sample demonstration data.
// We can connect this to actual execution history later.
const data = [
  { day: "Mon", passed: 35, failed: 8 },
  { day: "Tue", passed: 42, failed: 12 },
  { day: "Wed", passed: 38, failed: 6 },
  { day: "Thu", passed: 55, failed: 10 },
  { day: "Fri", passed: 48, failed: 7 },
  { day: "Sat", passed: 60, failed: 9 },
  { day: "Sun", passed: 52, failed: 5 },
];

export default function AnalyticsChart() {
  return (
    <div className="analytics-chart-content">
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={8}
            margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#263449"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              stroke="#8492a6"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              stroke="#8492a6"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={35}
            />

            <Tooltip
              cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
              contentStyle={{
                background: "#111c2e",
                border: "1px solid #263449",
                borderRadius: "10px",
                color: "#ffffff",
                fontSize: "12px",
              }}
            />

            <Bar
              dataKey="passed"
              name="Passed"
              fill="#22c55e"
              radius={[5, 5, 0, 0]}
              maxBarSize={30}
            />

            <Bar
              dataKey="failed"
              name="Failed"
              fill="#ef4444"
              radius={[5, 5, 0, 0]}
              maxBarSize={30}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-legend">
        <span>
          <i className="legend-dot passed-dot" />
          Passed
        </span>

        <span>
          <i className="legend-dot failed-dot" />
          Failed
        </span>
      </div>
    </div>
  );
}
