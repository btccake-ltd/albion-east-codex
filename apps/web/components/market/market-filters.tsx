"use client";

import { Badge } from "@/components/ui/badge";
import { AODP_CITIES, QUALITY_LABELS, type AodpCity } from "@/lib/api/endpoints";
import { cn } from "@/lib/utils";

interface Props {
  selectedCities: AodpCity[];
  onCitiesChange: (cities: AodpCity[]) => void;
  selectedQualities: number[];
  onQualitiesChange: (qualities: number[]) => void;
}

export function MarketFilters({
  selectedCities,
  onCitiesChange,
  selectedQualities,
  onQualitiesChange,
}: Props) {
  function toggleCity(city: AodpCity) {
    onCitiesChange(
      selectedCities.includes(city)
        ? selectedCities.filter((c) => c !== city)
        : [...selectedCities, city]
    );
  }

  function toggleQuality(q: number) {
    onQualitiesChange(
      selectedQualities.includes(q)
        ? selectedQualities.filter((x) => x !== q)
        : [...selectedQualities, q]
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cities</p>
        <div className="flex flex-wrap gap-1.5">
          {AODP_CITIES.map((city) => (
            <button
              key={city}
              onClick={() => toggleCity(city)}
              aria-pressed={selectedCities.includes(city)}
              className={cn(
                "rounded px-2.5 py-1 text-xs font-medium border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring",
                selectedCities.includes(city)
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quality</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(QUALITY_LABELS).map(([q, label]) => {
            const num = parseInt(q);
            return (
              <button
                key={q}
                onClick={() => toggleQuality(num)}
                aria-pressed={selectedQualities.includes(num)}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring",
                  selectedQualities.includes(num)
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
