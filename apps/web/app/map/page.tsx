"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

// world.json shape (relevant fields only)
interface WorldZone {
  UniqueName: string;
  DisplayName: string;
  Type: string;
  MinimumTier?: number;
  MaximumTier?: number;
}

type ZoneColor = "Safe" | "Yellow" | "Red" | "Black" | "Road";

const TYPE_COLOR: Record<string, ZoneColor> = {
  SAFEZONE: "Safe",
  YELLOW: "Yellow",
  RED: "Red",
  BLACK: "Black",
  ROAD: "Road",
};

const ZONE_BADGE_VARIANT: Record<ZoneColor, string> = {
  Safe: "bg-green-900/60 text-green-300 border-green-700",
  Yellow: "bg-yellow-900/60 text-yellow-300 border-yellow-700",
  Red: "bg-red-900/60 text-red-300 border-red-700",
  Black: "bg-purple-900/60 text-purple-300 border-purple-700",
  Road: "bg-slate-800 text-slate-300 border-slate-600",
};

export default function MapPage() {
  const [hoveredZone, setHoveredZone] = useState<WorldZone | null>(null);
  const [selectedZone, setSelectedZone] = useState<WorldZone | null>(null);

  // Load world.json lazily — it's 77 KB, cached after first require
  const getZone = useCallback((zoneId: string): WorldZone | null => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const world = require("@/data/world.json") as WorldZone[];
      return world.find((z) => z.UniqueName === zoneId) ?? null;
    } catch {
      return null;
    }
  }, []);

  function handleSvgMouseOver(e: React.MouseEvent<HTMLDivElement>) {
    const target = (e.target as SVGElement).closest("[data-zone-id]") as SVGElement | null;
    if (!target) { setHoveredZone(null); return; }
    const zoneId = target.getAttribute("data-zone-id") ?? "";
    setHoveredZone(getZone(zoneId));
  }

  function handleSvgClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = (e.target as SVGElement).closest("[data-zone-id]") as SVGElement | null;
    if (!target) return;
    const zoneId = target.getAttribute("data-zone-id") ?? "";
    setSelectedZone(getZone(zoneId));
  }

  const activeZone = selectedZone ?? hoveredZone;
  const zoneColor = activeZone
    ? (TYPE_COLOR[activeZone.Type] ?? "Black")
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-4">
      <div>
        <h1 className="text-3xl font-heading font-semibold flex items-center gap-2">
          <MapPin className="h-7 w-7 text-primary" /> World Map
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hover zones to preview · click to pin details.{" "}
          <span className="text-muted-foreground/60">
            Replace <code className="text-xs bg-muted px-1 rounded">public/map/albion-map.svg</code> with real zone paths.
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 rounded-lg border border-border overflow-hidden bg-muted/10">
          {/* SVG map container */}
          <div
            onMouseOver={handleSvgMouseOver}
            onMouseOut={() => setHoveredZone(null)}
            onClick={handleSvgClick}
            className="cursor-pointer w-full"
            role="application"
            aria-label="Albion world map"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/map/albion-map.svg"
              alt="Albion Online world map placeholder"
              className="w-full h-auto"
              draggable={false}
            />
          </div>
          <p className="text-center text-xs text-muted-foreground/40 py-1">
            Interactive zone detection requires inline SVG with data-zone-id attributes.
          </p>
        </div>

        <div className="space-y-3">
          {activeZone ? (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{activeZone.DisplayName || activeZone.UniqueName}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {zoneColor && (
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${ZONE_BADGE_VARIANT[zoneColor]}`}>
                    {zoneColor} Zone
                  </span>
                )}
                {(activeZone.MinimumTier || activeZone.MaximumTier) && (
                  <p className="text-muted-foreground text-xs">
                    Tier {activeZone.MinimumTier ?? "?"} – {activeZone.MaximumTier ?? "?"}
                  </p>
                )}
                <p className="text-xs text-muted-foreground font-mono">{activeZone.UniqueName}</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground text-sm">
                Hover a zone to see details
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-1"><CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Legend</CardTitle></CardHeader>
            <CardContent className="space-y-1.5">
              {(Object.entries(ZONE_BADGE_VARIANT) as [ZoneColor, string][]).map(([color, cls]) => (
                <div key={color} className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-sm border ${cls}`} />
                  <span className="text-xs">{color}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
