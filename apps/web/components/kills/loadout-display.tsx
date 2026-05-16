import { itemIconUrl } from "@/lib/api/render";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { QUALITY_LABELS } from "@/lib/api/endpoints";
import type { Loadout } from "@/lib/schemas/gameinfo";
import { cn } from "@/lib/utils";

const SLOT_LABELS: Record<string, string> = {
  MainHand: "Main Hand",
  OffHand: "Off Hand",
  Head: "Head",
  Armor: "Chest",
  Shoes: "Shoes",
  Bag: "Bag",
  Cape: "Cape",
  Mount: "Mount",
  Potion: "Potion",
  Food: "Food",
};

interface Props {
  equipment: Loadout | undefined;
  size?: "sm" | "md";
}

export function LoadoutDisplay({ equipment, size = "md" }: Props) {
  if (!equipment) return <p className="text-xs text-muted-foreground">No loadout data</p>;

  const slots = Object.entries(SLOT_LABELS);
  const iconSize = size === "sm" ? 32 : 40;

  return (
    <div className={cn("flex flex-wrap gap-1", size === "sm" && "gap-0.5")}>
      {slots.map(([slotKey, label]) => {
        const slot = equipment[slotKey as keyof Loadout];
        if (!slot?.Type) {
          return (
            <div
              key={slotKey}
              className={cn(
                "rounded border border-border bg-muted/30",
                size === "sm" ? "h-8 w-8" : "h-10 w-10"
              )}
              aria-label={`${label}: empty`}
            />
          );
        }
        return (
          <Tooltip key={slotKey}>
            <TooltipTrigger>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={itemIconUrl(slot.Type, slot.Quality ?? 1, 128)}
                  alt={slot.Type}
                  width={iconSize}
                  height={iconSize}
                  className="rounded border border-border"
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">{label}: {slot.Type}</p>
              {slot.Quality && (
                <p className="text-xs text-muted-foreground">{QUALITY_LABELS[slot.Quality]}</p>
              )}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
