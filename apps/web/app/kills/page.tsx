"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { LoadoutDisplay } from "@/components/kills/loadout-display";
import { getPriceAge } from "@/lib/albion/price-age";
import type { KillEvent } from "@/lib/schemas/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

export default function KillsPage() {
  const { data, isLoading, isError, dataUpdatedAt } = useQuery<KillEvent[]>({
    queryKey: ["kills"],
    queryFn: async () => {
      const res = await fetch("/api/kills?limit=50");
      const json: ApiResponse<KillEvent[]> = await res.json();
      if (!json.ok) throw new Error(json.error.message);
      return json.data;
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-semibold">Kill Feed</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            East server — refreshes every 30s
            {dataUpdatedAt ? ` · last updated ${getPriceAge(new Date(dataUpdatedAt).toISOString()).label}` : ""}
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertDescription>Failed to load kill events.</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        {data?.map((kill) => (
          <Card key={kill.EventId} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted-foreground text-xs">
                  {new Date(kill.TimeStamp).toLocaleString()}
                </span>
                {kill.Location && (
                  <Badge variant="outline" className="text-xs">{kill.Location}</Badge>
                )}
                <Badge variant="destructive" className="ml-auto text-xs">
                  {kill.TotalVictimKillFame.toLocaleString()} fame
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-green-400">Killer</p>
                  <Link href={`/players/${kill.Killer.Id}`} className="font-medium hover:text-primary transition-colors">
                    {kill.Killer.Name}
                    {kill.Killer.GuildName && (
                      <span className="ml-1 text-xs text-muted-foreground">[{kill.Killer.GuildName}]</span>
                    )}
                  </Link>
                  <LoadoutDisplay equipment={kill.Killer.Equipment} size="sm" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-destructive">Victim</p>
                  <Link href={`/players/${kill.Victim.Id}`} className="font-medium hover:text-primary transition-colors">
                    {kill.Victim.Name}
                    {kill.Victim.GuildName && (
                      <span className="ml-1 text-xs text-muted-foreground">[{kill.Victim.GuildName}]</span>
                    )}
                  </Link>
                  <LoadoutDisplay equipment={kill.Victim.Equipment} size="sm" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
