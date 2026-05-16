import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Sword, Users, Map } from "lucide-react";

const FEATURES = [
  {
    href: "/market",
    icon: TrendingUp,
    title: "Market Prices",
    description: "Real-time East server prices, history charts, and crafting profit estimates.",
  },
  {
    href: "/builds",
    icon: Sword,
    title: "Builds & Loadouts",
    description: "Plan and share gear setups with live cost estimates from market data.",
  },
  {
    href: "/players",
    icon: Users,
    title: "Players & Guilds",
    description: "Search any player or guild, view fame breakdowns and recent kill history.",
  },
  {
    href: "/map",
    icon: Map,
    title: "World Map",
    description: "Browse zone types, tier ranges, and safe/red/black classifications.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 space-y-12">
      <section className="text-center space-y-4">
        <h1 className="text-5xl font-heading font-semibold text-foreground">
          Albion <span className="text-primary">East Codex</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Market prices, player stats, builds, and zone maps for the{" "}
          <span className="text-foreground font-medium">East (Asia) server</span>.
          <br />
          Powered by the{" "}
          <a
            href="https://www.albion-online-data.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Albion Online Data Project
          </a>
          .
        </p>
        <p className="text-xs text-muted-foreground/60">
          Data may be stale or missing — this is community-sourced data, not official.
          Not affiliated with Sandbox Interactive GmbH.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FEATURES.map(({ href, icon: Icon, title, description }) => (
          <Link key={href} href={href}>
            <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer group">
              <CardContent className="p-5 flex gap-4">
                <div className="mt-0.5 rounded-md bg-primary/10 p-2 h-fit group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{title}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
