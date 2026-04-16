// =============================================================================
// RetentionChart
// Recharts AreaChart for audience retention points (ratio -> value)
// Highlights the ad segment via ReferenceArea.
// =============================================================================

import {
  Area,
  AreaChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RetentionPoint } from "../types";

interface RetentionChartProps {
  points: RetentionPoint[];
  durationSeconds: number | null;
  adStartSeconds: number;
  adEndSeconds: number;
}

function toPercent(value: number): number {
  return Math.round(value * 100);
}

export default function RetentionChart({
  points,
  durationSeconds,
  adStartSeconds,
  adEndSeconds,
}: RetentionChartProps) {
  if (!points || points.length === 0) {
    return (
      <div className="h-[120px] flex items-center justify-center text-xs text-[#94A3B8] bg-[#0F172A] border border-[#334155] rounded-lg">
        No data available for selected dates
      </div>
    );
  }

  const ratioStart =
    durationSeconds && durationSeconds > 0 ? adStartSeconds / durationSeconds : null;
  const ratioEnd =
    durationSeconds && durationSeconds > 0 ? adEndSeconds / durationSeconds : null;

  const data = points.map((p) => ({ ratio: p.ratio, value: p.value }));

  return (
    <div className="h-[120px] bg-[#0F172A] border border-[#334155] rounded-lg p-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="retentionFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity={0.05} />
            </linearGradient>
          </defs>

          {ratioStart !== null && ratioEnd !== null && (
            <ReferenceArea
              x1={ratioStart}
              x2={ratioEnd}
              fill="#F97316"
              fillOpacity={0.15}
              strokeOpacity={0}
            />
          )}

          <XAxis
            dataKey="ratio"
            type="number"
            domain={[0, 1]}
            tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`}
            tick={{ fill: "#64748B", fontSize: 10 }}
            axisLine={{ stroke: "#334155" }}
            tickLine={false}
          />
          <YAxis
            dataKey="value"
            type="number"
            domain={[0, 1]}
            tickFormatter={(v) => `${toPercent(Number(v))}%`}
            tick={{ fill: "#64748B", fontSize: 10 }}
            axisLine={{ stroke: "#334155" }}
            tickLine={false}
            width={34}
          />
          <Tooltip
            formatter={(value: unknown) => {
              const n = typeof value === "number" ? value : Number(value);
              if (Number.isNaN(n)) return ["--", "Retention"];
              return [`${toPercent(n)}%`, "Retention"];
            }}
            labelFormatter={(label: unknown) => {
              const n = typeof label === "number" ? label : Number(label);
              if (Number.isNaN(n)) return "Position";
              return `Position: ${Math.round(n * 100)}%`;
            }}
            contentStyle={{
              background: "#0B1220",
              border: "1px solid #334155",
              borderRadius: 8,
              color: "#F1F5F9",
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#EF4444"
            strokeWidth={2}
            fill="url(#retentionFill)"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

