"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { GlobalSearch } from "@/components/shared/global-search";
import { Shield } from "lucide-react";

const NAV_LINKS = [
  { href: "/market", label: "Market" },
  { href: "/builds", label: "Builds" },
  { href: "/kills", label: "Kill Feed" },
  { href: "/map", label: "Map" },
] as const;

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-heading font-semibold text-primary">
          <Shield className="h-5 w-5" />
          <span className="hidden sm:inline">Albion East Codex</span>
          <span className="sm:hidden">AEC</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <GlobalSearch />
        </div>
      </div>
    </header>
  );
}
