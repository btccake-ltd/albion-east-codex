"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Share2, Save, Trash2, Plus } from "lucide-react";
import { itemIconUrl } from "@/lib/api/render";
import {
  LOADOUT_SLOTS,
  encodeLoadout,
  decodeLoadout,
  type LoadoutSlot,
  type LoadoutItems,
} from "@/lib/albion/loadout-url";
import { QUALITY_LABELS, AODP_CITIES } from "@/lib/api/endpoints";
import type { ItemEntry } from "@/lib/albion/search";
import type { MarketPrice } from "@/lib/schemas/aodp";
import type { ApiResponse } from "@/lib/schemas/aodp";
import { cn } from "@/lib/utils";

const SLOT_DISPLAY: Record<LoadoutSlot, { label: string; icon?: string }> = {
  head: { label: "Head" },
  chest: { label: "Chest" },
  shoes: { label: "Shoes" },
  mainHand: { label: "Main Hand" },
  offHand: { label: "Off Hand" },
  cape: { label: "Cape" },
  bag: { label: "Bag" },
  mount: { label: "Mount" },
  food: { label: "Food" },
  potion: { label: "Potion" },
};

const STORAGE_KEY = "albion-east:loadouts";

interface SavedLoadout {
  id: string;
  name: string;
  items: LoadoutItems;
}

function loadSaved(): SavedLoadout[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToDB(loadouts: SavedLoadout[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loadouts));
}

function ItemPicker({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: ItemEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  const { data, isFetching } = useQuery<ItemEntry[]>({
    queryKey: ["item-search", debounced],
    queryFn: async () => {
      if (!debounced.trim()) return [];
      const res = await fetch(`/api/items?q=${encodeURIComponent(debounced)}&limit=30`);
      const json = await res.json();
      return json.ok ? json.data : [];
    },
    enabled: debounced.length > 0,
    staleTime: 60_000,
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md max-h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Pick an item</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items…"
          className="shrink-0"
        />
        <div className="overflow-y-auto flex-1 mt-2 space-y-1">
          {isFetching && <Skeleton className="h-10 w-full" />}
          {!isFetching && debounced && (!data || !data.length) && (
            <p className="text-sm text-muted-foreground text-center py-4">No results</p>
          )}
          {data?.map((item) => (
            <button
              key={item.UniqueName}
              onClick={() => { onSelect(item); onClose(); setQuery(""); }}
              className="flex w-full items-center gap-3 rounded px-2 py-1.5 text-sm hover:bg-accent transition-colors text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={itemIconUrl(item.UniqueName, 1, 64)} alt="" width={28} height={28} className="rounded" />
              <span>
                <span className="font-medium">{item.LocalizedNames?.["EN-US"] ?? item.UniqueName}</span>
                <span className="ml-2 text-xs text-muted-foreground">{item.UniqueName}</span>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function BuildsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<LoadoutItems>({});
  const [pickerSlot, setPickerSlot] = useState<LoadoutSlot | null>(null);
  const [savedLoadouts, setSavedLoadouts] = useState<SavedLoadout[]>([]);
  const [loadoutName, setLoadoutName] = useState("My Loadout");

  // Restore from URL on mount
  useEffect(() => {
    const b = searchParams.get("b");
    if (b) {
      const decoded = decodeLoadout(b);
      if (decoded) setItems(decoded);
    }
    setSavedLoadouts(loadSaved());
  }, [searchParams]);

  const allItemIds = Object.values(items).filter(Boolean) as string[];

  const { data: prices } = useQuery<MarketPrice[]>({
    queryKey: ["loadout-prices", allItemIds.join(",")],
    queryFn: async () => {
      const res = await fetch(`/api/market/prices?items=${allItemIds.join(",")}&locations=Caerleon`);
      const json: ApiResponse<MarketPrice[]> = await res.json();
      return json.ok ? json.data : [];
    },
    enabled: allItemIds.length > 0,
    staleTime: 60_000,
  });

  const totalPrice = prices
    ? prices.reduce((sum, p) => sum + (p.sell_price_min || 0), 0)
    : 0;

  function handleSelect(item: ItemEntry) {
    if (!pickerSlot) return;
    setItems((prev) => ({ ...prev, [pickerSlot]: item.UniqueName }));
  }

  function clearSlot(slot: LoadoutSlot) {
    setItems((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  }

  function handleShare() {
    const encoded = encodeLoadout(items);
    const url = `${window.location.origin}/builds?b=${encoded}`;
    navigator.clipboard.writeText(url).then(() => toast.success("Link copied!"));
  }

  function handleSave() {
    const next: SavedLoadout[] = [
      ...loadSaved(),
      { id: crypto.randomUUID(), name: loadoutName, items },
    ];
    saveToDB(next);
    setSavedLoadouts(next);
    toast.success(`Saved "${loadoutName}"`);
  }

  function loadLoadout(loadout: SavedLoadout) {
    setItems(loadout.items);
    setLoadoutName(loadout.name);
  }

  function deleteLoadout(id: string) {
    const next = loadSaved().filter((l) => l.id !== id);
    saveToDB(next);
    setSavedLoadouts(next);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-3xl font-heading font-semibold">Builds &amp; Loadouts</h1>
        <div className="flex items-center gap-2">
          <Input
            value={loadoutName}
            onChange={(e) => setLoadoutName(e.target.value)}
            className="h-8 w-36 text-sm"
            aria-label="Loadout name"
          />
          <Button size="sm" variant="outline" onClick={handleSave}>
            <Save className="h-3.5 w-3.5 mr-1" /> Save
          </Button>
          <Button size="sm" variant="outline" onClick={handleShare}>
            <Share2 className="h-3.5 w-3.5 mr-1" /> Share
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Equipment Slots</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {LOADOUT_SLOTS.map((slot) => {
                  const itemId = items[slot];
                  const displayMeta = SLOT_DISPLAY[slot];
                  return (
                    <div key={slot} className="flex flex-col items-center gap-1.5">
                      <p className="text-xs text-muted-foreground">{displayMeta.label}</p>
                      <div className="relative group">
                        <button
                          onClick={() => setPickerSlot(slot)}
                          className={cn(
                            "relative h-16 w-16 rounded-lg border-2 border-dashed transition-colors flex items-center justify-center",
                            itemId
                              ? "border-border hover:border-primary/60"
                              : "border-border/50 hover:border-primary/40"
                          )}
                          aria-label={`Set ${displayMeta.label}`}
                        >
                          {itemId ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={itemIconUrl(itemId, 1, 128)}
                              alt={itemId}
                              width={56}
                              height={56}
                              className="rounded-md"
                            />
                          ) : (
                            <Plus className="h-5 w-5 text-muted-foreground/50" />
                          )}
                        </button>
                        {itemId && (
                          <button
                            onClick={() => clearSlot(slot)}
                            className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            aria-label={`Remove ${displayMeta.label}`}
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        )}
                      </div>
                      {itemId && (
                        <p className="text-xs text-muted-foreground text-center truncate w-16">{itemId}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Price Estimate</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-1">Caerleon sell prices</p>
              <p className="text-3xl font-heading font-semibold text-primary">
                {totalPrice.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">silver</p>
            </CardContent>
          </Card>

          {savedLoadouts.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Saved Loadouts</CardTitle></CardHeader>
              <CardContent className="space-y-1.5 p-3">
                {savedLoadouts.map((l) => (
                  <div key={l.id} className="flex items-center gap-2">
                    <button
                      onClick={() => loadLoadout(l)}
                      className="flex-1 text-left text-sm px-2 py-1 rounded hover:bg-accent transition-colors truncate"
                    >
                      {l.name}
                    </button>
                    <button
                      onClick={() => deleteLoadout(l.id)}
                      className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                      aria-label={`Delete ${l.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ItemPicker
        open={pickerSlot !== null}
        onClose={() => setPickerSlot(null)}
        onSelect={handleSelect}
      />
    </div>
  );
}

export default function BuildsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-8"><Skeleton className="h-64 w-full" /></div>}>
      <BuildsInner />
    </Suspense>
  );
}
