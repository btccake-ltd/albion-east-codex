"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { MarketHistory } from "@/lib/schemas/aodp";
import type { ApiResponse } from "@/lib/schemas/aodp";

// Defer Recharts — heavy bundle
const LazyChart = dynamic(() => import("./price-chart-inner"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

interface Props {
  itemId: string;
  locations: string[];
  timeRange: "7d" | "30d";
}

function getDateRange(range: "7d" | "30d"): { date: string; end_date: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (range === "7d" ? 7 : 30));
  const fmt = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${d.getFullYear()}`;
  return { date: fmt(start), end_date: fmt(end) };
}

export function PriceChart({ itemId, locations, timeRange }: Props) {
  const { date, end_date } = getDateRange(timeRange);
  const params = new URLSearchParams({
    items: itemId,
    locations: locations.join(","),
    date,
    end_date,
    time_scale: "24",
  });

  const { data, isLoading } = useQuery<MarketHistory[]>({
    queryKey: ["history", itemId, locations.join(","), timeRange],
    queryFn: async () => {
      const res = await fetch(`/api/market/history?${params}`);
      const json: ApiResponse<MarketHistory[]> = await res.json();
      if (!json.ok) return [];
      return json.data;
    },
    enabled: !!itemId && locations.length > 0,
    staleTime: 300_000,
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (!data || data.length === 0) return null;

  return <LazyChart data={data} />;
}
