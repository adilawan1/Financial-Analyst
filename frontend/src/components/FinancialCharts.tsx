"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, BarChart2, AlertCircle } from "lucide-react";
import type { ChartData } from "@/types";

const PALETTE = [
  "#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
];

const EMPTY_LINE = Array.from({ length: 8 }, (_, i) => ({
  name: `Q${i + 1}`,
  Revenue: 420 + i * 38 + Math.round(Math.sin(i) * 25),
  "Net Income": 80 + i * 12 + Math.round(Math.cos(i) * 10),
}));

const EMPTY_BAR = [
  { name: "COGS", value: 310 },
  { name: "OpEx", value: 185 },
  { name: "R&D", value: 92 },
  { name: "SG&A", value: 74 },
  { name: "D&A", value: 41 },
];

const customTooltip = {
  contentStyle: {
    background: "#0d1120",
    border: "1px solid #1e2233",
    borderRadius: 10,
    color: "#f1f5f9",
    fontSize: 12,
  },
  itemStyle: { color: "#94a3b8" },
  labelStyle: { color: "#6366f1", fontWeight: 600 },
  cursor: { fill: "rgba(99,102,241,0.06)" },
};

interface Props {
  data: ChartData | null;
}

export function FinancialCharts({ data }: Props) {
  const hasRealData = data && data.labels.length > 0 && data.series.length > 0;

  // Build line chart data
  const lineData = hasRealData
    ? data.labels.map((label, i) => {
        const point: Record<string, string | number> = { name: label };
        data.series.slice(0, 4).forEach((s) => {
          point[s.name] = s.data[i] ?? 0;
        });
        return point;
      })
    : EMPTY_LINE;

  const lineKeys = hasRealData
    ? data.series.slice(0, 4).map((s) => s.name)
    : ["Revenue", "Net Income"];

  // Build bar chart data
  const barData = hasRealData
    ? data.series.slice(0, 5).map((s) => ({
        name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name,
        value: s.data.reduce((a, b) => a + b, 0),
      }))
    : EMPTY_BAR;

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      {/* ── Trend chart ── */}
      <div className="bento-card p-4 flex-1" style={{ minHeight: 200 }}>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-[#6366f1]" />
          <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">
            Performance Trend
          </span>
          {!hasRealData && (
            <span className="ml-auto text-[9px] text-[#374151] bg-[#161927] px-2 py-0.5 rounded-full border border-[#1e2233]">
              sample data
            </span>
          )}
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={lineData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2233" />
            <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip {...customTooltip} />
            <Legend
              wrapperStyle={{ fontSize: 10, color: "#64748b", paddingTop: 4 }}
            />
            {lineKeys.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={PALETTE[i % PALETTE.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: PALETTE[i % PALETTE.length] }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Breakdown chart ── */}
      <div className="bento-card p-4 flex-1" style={{ minHeight: 200 }}>
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 className="w-4 h-4 text-[#06b6d4]" />
          <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">
            Cost Breakdown
          </span>
          {!hasRealData && (
            <span className="ml-auto text-[9px] text-[#374151] bg-[#161927] px-2 py-0.5 rounded-full border border-[#1e2233]">
              sample data
            </span>
          )}
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2233" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip {...customTooltip} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {barData.map((_, i) => (
                <rect key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Upload nudge (shown when no data) ── */}
      {!hasRealData && (
        <div className="bento-card p-4 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#f59e0b] flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#64748b] leading-relaxed">
            Charts will populate with your Excel data after the first analysis.
            Sample data is shown above.
          </p>
        </div>
      )}
    </div>
  );
}
