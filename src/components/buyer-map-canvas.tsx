"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  SAMPLE_CAMPUS,
  buyerKindLabel,
  type BuyerQuote,
} from "@/lib/buyers";
import { formatCurrency, formatMiles } from "@/lib/format";

function priceIcon(label: string, selected: boolean) {
  const selectedClass = selected ? " is-selected" : "";
  return L.divIcon({
    className: "recharge-pin-wrap",
    html: `<span class="recharge-pin${selectedClass}">${label}</span>`,
    iconSize: [88, 36],
    iconAnchor: [44, 36],
    popupAnchor: [0, -32],
  });
}

function FitBounds({ offers }: { offers: BuyerQuote[] }) {
  const map = useMap();

  useEffect(() => {
    const points: L.LatLngExpression[] = [
      [SAMPLE_CAMPUS.lat, SAMPLE_CAMPUS.lng],
      ...offers.map((offer) => [offer.buyer.lat, offer.buyer.lng] as [number, number]),
    ];
    map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 13 });
  }, [map, offers]);

  return null;
}

export default function BuyerMapCanvas({
  offers,
  selectedId = null,
  onSelect,
}: {
  offers: BuyerQuote[];
  selectedId?: string | null;
  onSelect?: (buyerId: string) => void;
}) {
  const icons = useMemo(() => {
    const next = new Map<string, L.DivIcon>();
    for (const offer of offers) {
      next.set(offer.buyer.id, priceIcon(formatCurrency(offer.payout), offer.buyer.id === selectedId));
    }
    return next;
  }, [offers, selectedId]);

  return (
    <MapContainer
      center={[SAMPLE_CAMPUS.lat, SAMPLE_CAMPUS.lng]}
      zoom={12}
      scrollWheelZoom={false}
      className="recharge-map h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds offers={offers} />
      <CircleMarker
        center={[SAMPLE_CAMPUS.lat, SAMPLE_CAMPUS.lng]}
        radius={8}
        pathOptions={{
          color: "#0f5c3d",
          weight: 2,
          fillColor: "#d6f26a",
          fillOpacity: 1,
        }}
      >
        <Popup>
          <p className="font-semibold">Sample campus</p>
          <p>Menlo Park. Distances are measured from here. Demo data.</p>
        </Popup>
      </CircleMarker>
      {offers.map((offer) => (
        <Marker
          key={offer.buyer.id}
          position={[offer.buyer.lat, offer.buyer.lng]}
          icon={icons.get(offer.buyer.id)}
          title={`${offer.buyer.name}, ${formatCurrency(offer.payout)}`}
          eventHandlers={
            onSelect
              ? {
                  click: () => onSelect(offer.buyer.id),
                }
              : undefined
          }
        >
          <Popup>
            <p className="font-semibold">{offer.buyer.name}</p>
            <p>
              {buyerKindLabel(offer.buyer.kind)} · {offer.buyer.city}
            </p>
            <p>{formatMiles(offer.distanceMiles)} from the sample campus</p>
            <p className="font-semibold text-forest">
              Would pay {formatCurrency(offer.payout)}
            </p>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
