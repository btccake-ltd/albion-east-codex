"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadoutDisplay } from "@/components/kills/loadout-display";
import type { PlayerStats, KillEvent } from "@/lib/schemas/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

function FameStat({ label, value }: { label: string; value: number | undefined }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-heading font-semibold text-primary">{(value ?? 0).toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function KillList({ events, type }: { events: KillEvent[]; type: "kills" | "deaths" }) {
  if (!events.length) return <p className="text-sm text-muted-foreground py-4">No recent {type}.</p>;

  return (
    <div className="space-y-2">
      {events.map((e) => (
        <Card key={e.EventId}>
          <CardContent className="p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {new Date(e.TimeStamp).toLocaleString()}
              {e.Location && <Badge variant="outline" className="text-xs">{e.Location}</Badge>}
              <Badge variant="destructive" className="ml-auto">{e.TotalVictimKillFame.toLocaleString()} fame</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-green-400 font-semibold mb-1">Killer: {e.Killer.Name}</p>
                <LoadoutDisplay equipment={e.Killer.Equipment} size="sm" />
              </div>
              <div>
                <p className="text-xs text-destructive font-semibold mb-1">Victim: {e.Victim.Name}</p>
                <LoadoutDisplay equipment={e.Victim.Equipment} size="sm" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data, isLoading, isError } = useQuery<PlayerStats & { kills: KillEvent[]; deaths: KillEvent[] }>({
    queryKey: ["player", id],
    queryFn: async () => {
      const res = await fetch(`/api/players/${encodeURIComponent(id)}`);
      const json: ApiResponse<PlayerStats & { kills: KillEvent[]; deaths: KillEvent[] }> = await res.json();
      if (!json.ok) throw new Error(json.error.message);
      return json.data;
    },
    staleTime: 300_000,
  });

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-32 w-full" />
    </div>
  );

  if (isError || !data) return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Alert variant="destructive"><AlertDescription>Player not found or API error.</AlertDescription></Alert>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold">{data.Name}</h1>
        <div className="mt-1 flex flex-wrap gap-2">
          {data.GuildName && (
            <Link href={`/guilds/${data.GuildId}`}>
              <Badge variant="secondary" className="hover:bg-secondary/80 cursor-pointer">{data.GuildName}</Badge>
            </Link>
          )}
          {data.AllianceName && (
            <Badge variant="outline">[{data.AllianceName}]</Badge>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="py-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <FameStat label="Kill Fame" value={data.KillFame} />
            <FameStat label="Death Fame" value={data.DeathFame} />
            <FameStat label="PvE Fame" value={data.PveFame} />
            <FameStat label="Gathering Fame" value={data.GatheringFame} />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="kills">
        <TabsList>
          <TabsTrigger value="kills">Recent Kills ({data.kills.length})</TabsTrigger>
          <TabsTrigger value="deaths">Recent Deaths ({data.deaths.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="kills" className="mt-4">
          <KillList events={data.kills} type="kills" />
        </TabsContent>
        <TabsContent value="deaths" className="mt-4">
          <KillList events={data.deaths} type="deaths" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
