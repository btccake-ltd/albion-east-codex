"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ItemEntry } from "@/lib/albion/search";

interface Props {
  onSelect: (item: ItemEntry) => void;
  placeholder?: string;
}

export function ItemSearch({ onSelect, placeholder = "Search items (e.g. T4_BAG)…" }: Props) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  const { data, isFetching } = useQuery({
    queryKey: ["item-search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return [];
      const res = await fetch(`/api/items?q=${encodeURIComponent(debouncedQuery)}`);
      const json = await res.json();
      if (!json.ok) return [];
      return json.data as ItemEntry[];
    },
    enabled: debouncedQuery.length > 0,
    staleTime: 60_000,
  });

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const results = data ?? [];

  function select(item: ItemEntry) {
    onSelect(item);
    setQuery(item.LocalizedNames?.["EN-US"] ?? item.UniqueName);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="pl-8"
          aria-label="Search items"
          aria-autocomplete="list"
          aria-expanded={open}
          role="combobox"
        />
      </div>

      {open && (query.length > 0) && (
        <div
          className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover shadow-md max-h-72 overflow-y-auto"
          role="listbox"
        >
          {isFetching && (
            <div className="p-2 space-y-1">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          )}
          {!isFetching && results.length === 0 && (
            <p className="p-3 text-sm text-muted-foreground text-center">No items found</p>
          )}
          {results.map((item) => (
            <button
              key={item.UniqueName}
              role="option"
              aria-selected={false}
              onClick={() => select(item)}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground text-left transition-colors"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/item-icon?id=${item.UniqueName}`}
                alt=""
                width={32}
                height={32}
                className="rounded shrink-0"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <span className="flex flex-col">
                <span className="font-medium">{item.LocalizedNames?.["EN-US"] ?? item.UniqueName}</span>
                <span className="text-xs text-muted-foreground">{item.UniqueName}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
