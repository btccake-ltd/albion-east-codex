"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Users, User } from "lucide-react";
import type { SearchResponse } from "@/lib/schemas/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

function SearchResults() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";

  const { data, isLoading, isError } = useQuery<SearchResponse>({
    queryKey: ["search", q],
    queryFn: async () => {
      const res = await fetch(`/api/players?q=${encodeURIComponent(q)}`);
      const json: ApiResponse<SearchResponse> = await res.json();
      if (!json.ok) throw new Error(json.error.message);
      return json.data;
    },
    enabled: q.length > 0,
    staleTime: 300_000,
  });

  if (!q) {
    return (
      <p className="text-center text-muted-foreground py-16">
        Enter a player or guild name in the search bar above.
      </p>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Search failed. Please try again.</AlertDescription>
      </Alert>
    );
  }

  const players = data?.players ?? [];
  const guilds = data?.guilds ?? [];

  if (!players.length && !guilds.length) {
    return <p className="text-center text-muted-foreground py-16">No results for &ldquo;{q}&rdquo;</p>;
  }

  return (
    <div className="space-y-6">
      {players.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            <User className="h-4 w-4" /> Players ({players.length})
          </h2>
          <div className="space-y-1.5">
            {players.map((p) => (
              <Link key={p.Id} href={`/players/${p.Id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="flex items-center gap-3 py-3 px-4">
                    <span className="font-medium">{p.Name}</span>
                    {p.GuildName && (
                      <Badge variant="secondary" className="text-xs">{p.GuildName}</Badge>
                    )}
                    {p.AllianceName && (
                      <Badge variant="outline" className="text-xs">[{p.AllianceName}]</Badge>
                    )}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {p.KillFame?.toLocaleString() ?? 0} kill fame
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {guilds.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            <Users className="h-4 w-4" /> Guilds ({guilds.length})
          </h2>
          <div className="space-y-1.5">
            {guilds.map((g) => (
              <Link key={g.Id} href={`/guilds/${g.Id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="flex items-center gap-3 py-3 px-4">
                    <span className="font-medium">{g.Name}</span>
                    {g.AllianceName && (
                      <Badge variant="outline" className="text-xs">[{g.AllianceName}]</Badge>
                    )}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {g.KillFame?.toLocaleString() ?? 0} kill fame
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function PlayersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="text-3xl font-heading font-semibold">Player &amp; Guild Search</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
