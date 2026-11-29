"use client";

import dynamic from "next/dynamic";
import type { BuyerQuote } from "@/lib/buyers";

const BuyerMapCanvas = dynamic(() => import("@/components/buyer-map-canvas"), {
  ssr: false,
  loading: () => (
    <div
      className="grid h-full min-h-72 place-items-center bg-forest-soft text-sm text-muted"
      role="status"
    >
      Loading map…
    </div>
  ),
});

export function BuyerMap({
  offers,
  selectedId,
  onSelect,
}: {
  offers: BuyerQuote[];
  selectedId?: string | null;
  onSelect?: (buyerId: string) => void;
}) {
  return <BuyerMapCanvas offers={offers} selectedId={selectedId} onSelect={onSelect} />;
}
