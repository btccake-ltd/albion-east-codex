/** Returns how old a price date string is as a human-readable label + colour class. */
export type AgeStatus = "fresh" | "stale" | "old";

export interface PriceAge {
  label: string;
  status: AgeStatus;
  /** Tailwind text colour class matching the age status */
  colorClass: string;
}

export function getPriceAge(dateString: string | null | undefined): PriceAge {
  if (!dateString) {
    return { label: "No data", status: "old", colorClass: "text-age-old" };
  }

  const ms = Date.now() - new Date(dateString).getTime();
  const hours = ms / 3_600_000;

  if (hours < 1) {
    const mins = Math.round(ms / 60_000);
    return {
      label: `${mins}m ago`,
      status: "fresh",
      colorClass: "text-age-fresh",
    };
  }
  if (hours < 6) {
    return {
      label: `${Math.round(hours)}h ago`,
      status: "fresh",
      colorClass: "text-age-fresh",
    };
  }
  if (hours < 24) {
    return {
      label: `${Math.round(hours)}h ago`,
      status: "stale",
      colorClass: "text-age-stale",
    };
  }
  const days = Math.round(hours / 24);
  return {
    label: `${days}d ago`,
    status: "old",
    colorClass: "text-age-old",
  };
}
