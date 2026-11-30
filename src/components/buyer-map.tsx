"use client";

import dynamic from "next/dynamic";
import type { BuyerQuote } from "@/lib/buyers";

const BuyerMapCanvas = dynamic(() => import("@/components/buyer-map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="h-full min-h-72 bg-forest-soft p-4" role="status" aria-busy="true">
      <p className="sr-only">Loading map</p>
      <div className="recharge-skeleton h-full min-h-64 rounded-xl" />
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
