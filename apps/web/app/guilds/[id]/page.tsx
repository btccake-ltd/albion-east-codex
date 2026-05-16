"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Guild, GuildMember, KillEvent } from "@/lib/schemas/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

export default function GuildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data, isLoading, isError } = useQuery<Guild & { members: GuildMember[]; top: KillEvent[] }>({
    queryKey: ["guild", id],
    queryFn: async () => {
      const res = await fetch(`/api/guilds/${encodeURIComponent(id)}`);
      const json: ApiResponse<Guild & { members: GuildMember[]; top: KillEvent[] }> = await res.json();
      if (!json.ok) throw new Error(json.error.message);
      return json.data;
    },
    staleTime: 300_000,
  });

  if (isLoading) return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-32 w-full" />
    </div>
  );

  if (isError || !data) return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Alert variant="destructive"><AlertDescription>Guild not found or API error.</AlertDescription></Alert>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold">{data.Name}</h1>
        {data.AllianceName && (
          <Badge variant="outline" className="mt-1">[{data.AllianceName}]</Badge>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Kill Fame", value: data.KillFame },
          { label: "Death Fame", value: data.DeathFame },
          { label: "Members", value: data.MemberCount ?? data.members.length },
          { label: "Attacks Won", value: data.AttacksWon ?? 0 },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardContent className="py-4 text-center">
              <p className="text-2xl font-heading font-semibold text-primary">{(value ?? 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Members</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Kill Fame</TableHead>
                  <TableHead className="text-right">Death Fame</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.members.slice(0, 50).map((m) => (
                  <TableRow key={m.Id}>
                    <TableCell>
                      <Link href={`/players/${m.Id}`} className="hover:text-primary transition-colors">
                        {m.Name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{(m.KillFame ?? 0).toLocaleString()}</TableCell>
                    <TableCell className="text-right tabular-nums">{(m.DeathFame ?? 0).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
