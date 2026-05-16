"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getPriceAge } from "@/lib/albion/price-age";
import { QUALITY_LABELS } from "@/lib/api/endpoints";
import { cn } from "@/lib/utils";
import type { MarketPrice } from "@/lib/schemas/aodp";

interface Props {
  data: MarketPrice[] | undefined;
  isLoading: boolean;
  isError: boolean;
}

function fmt(n: number) {
  if (!n) return "—";
  return n.toLocaleString();
}

export function MarketTable({ data, isLoading, isError }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2" role="status" aria-label="Loading market prices">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load market data. The upstream may be temporarily unavailable.</AlertDescription>
      </Alert>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/20 py-12 text-center text-sm text-muted-foreground">
        No recent market data found for these filters. <br />
        Try different cities or check that the item exists on the East server.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>City</TableHead>
            <TableHead>Quality</TableHead>
            <TableHead className="text-right">Sell (min)</TableHead>
            <TableHead className="text-right hidden md:table-cell">Updated</TableHead>
            <TableHead className="text-right">Buy (max)</TableHead>
            <TableHead className="text-right hidden md:table-cell">Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, i) => {
            const sellAge = getPriceAge(row.sell_price_min_date);
            const buyAge = getPriceAge(row.buy_price_max_date);
            return (
              <TableRow key={`${row.city}-${row.quality}-${i}`}>
                <TableCell className="font-medium">{row.city}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">
                    {QUALITY_LABELS[row.quality] ?? `Q${row.quality}`}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fmt(row.sell_price_min)}
                </TableCell>
                <TableCell className={cn("text-right text-xs hidden md:table-cell", sellAge.colorClass)}>
                  <Tooltip>
                    <TooltipTrigger className="cursor-default">{sellAge.label}</TooltipTrigger>
                    <TooltipContent>
                      {row.sell_price_min_date
                        ? new Date(row.sell_price_min_date).toLocaleString()
                        : "Unknown"}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fmt(row.buy_price_max)}
                </TableCell>
                <TableCell className={cn("text-right text-xs hidden md:table-cell", buyAge.colorClass)}>
                  <Tooltip>
                    <TooltipTrigger className="cursor-default">{buyAge.label}</TooltipTrigger>
                    <TooltipContent>
                      {row.buy_price_max_date
                        ? new Date(row.buy_price_max_date).toLocaleString()
                        : "Unknown"}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
