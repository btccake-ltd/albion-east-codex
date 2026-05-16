import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MarketTable } from "@/components/market/market-table";
import type { MarketPrice } from "@/lib/schemas/aodp";

// Tooltip requires context from next/navigation in tests — mock it
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/market",
  useSearchParams: () => new URLSearchParams(),
}));

// Wrap in a minimal TooltipProvider stub
vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TooltipProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const SAMPLE_PRICES: MarketPrice[] = [
  {
    item_id: "T4_BAG",
    city: "Caerleon",
    quality: 1,
    sell_price_min: 15000,
    sell_price_min_date: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    sell_price_max: 18000,
    sell_price_max_date: new Date().toISOString(),
    buy_price_min: 10000,
    buy_price_min_date: new Date().toISOString(),
    buy_price_max: 12000,
    buy_price_max_date: new Date().toISOString(),
  },
];

describe("MarketTable", () => {
  it("renders loading skeletons when isLoading", () => {
    render(<MarketTable data={undefined} isLoading={true} isError={false} />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders error alert when isError", () => {
    render(<MarketTable data={undefined} isLoading={false} isError={true} />);
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it("renders empty state when data is empty", () => {
    render(<MarketTable data={[]} isLoading={false} isError={false} />);
    expect(screen.getByText(/no recent market data/i)).toBeInTheDocument();
  });

  it("renders price rows when data present", () => {
    render(<MarketTable data={SAMPLE_PRICES} isLoading={false} isError={false} />);
    expect(screen.getByText("Caerleon")).toBeInTheDocument();
    expect(screen.getByText("15,000")).toBeInTheDocument();
    expect(screen.getByText("Normal")).toBeInTheDocument();
  });
});
