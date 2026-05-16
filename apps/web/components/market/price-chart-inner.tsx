"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { MarketHistory } from "@/lib/schemas/aodp";

const COLOURS = ["#d4a843", "#62a8d4", "#72d494", "#d46262", "#a462d4", "#d4a462"];

interface Props {
  data: MarketHistory[];
}

export default function PriceChartInner({ data }: Props) {
  // Merge all series onto a shared timestamp axis
  const timestampMap = new Map<string, Record<string, number>>();

  data.forEach((series, idx) => {
    const key = `${series.location} (Q${series.quality})`;
    series.data.forEach((point) => {
      const existing = timestampMap.get(point.timestamp) ?? {};
      existing[key] = point.avg_price;
      timestampMap.set(point.timestamp, existing);
    });
  });

  const chartData = Array.from(timestampMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([ts, values]) => ({
      ts: new Date(ts).toLocaleDateString(),
      ...values,
    }));

  const seriesKeys = data.map((s) => `${s.location} (Q${s.quality})`);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 8%)" />
        <XAxis dataKey="ts" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v: number) => v.toLocaleString()} tick={{ fontSize: 11 }} width={70} />
        <Tooltip
          formatter={(value) => typeof value === "number" ? value.toLocaleString() : String(value ?? "")}
          contentStyle={{ background: "oklch(0.18 0.01 260)", border: "1px solid oklch(1 0 0 / 10%)" }}
        />
        <Legend />
        {seriesKeys.map((key, i) => (
          <Line
            key={key}
            dataKey={key}
            stroke={COLOURS[i % COLOURS.length]}
            dot={false}
            strokeWidth={2}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
