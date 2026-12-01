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
  type PlaceOrigin,
} from "@/lib/buyers";
import { formatCurrency, formatMiles } from "@/lib/format";

function priceIcon(label: string, selected: boolean) {
  const selectedClass = selected ? " is-selected" : "";
  return L.divIcon({
    className: "recharge-pin-wrap",
    html: `<span class="recharge-pin${selectedClass}">${label}</span>`,
    iconSize: [88, 44],
    iconAnchor: [44, 44],
    popupAnchor: [0, -32],
  });
}

function FitBounds({ offers, origin }: { offers: BuyerQuote[]; origin: PlaceOrigin }) {
  const map = useMap();

  const lat = origin.lat;
  const lng = origin.lng;
  const offerKey = offers.map((offer) => `${offer.buyer.id}:${offer.buyer.lat}:${offer.buyer.lng}`).join("|");

  useEffect(() => {
    const points: L.LatLngExpression[] = [
      [lat, lng],
      ...offers.map((offer) => [offer.buyer.lat, offer.buyer.lng] as [number, number]),
    ];
    if (points.length === 1) {
      map.setView(points[0], 12);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 13 });
  }, [map, offers, lat, lng, offerKey]);

  return null;
}

const SAMPLE_ORIGIN: PlaceOrigin = {
  label: `${SAMPLE_CAMPUS.name}, ${SAMPLE_CAMPUS.city}`,
  lat: SAMPLE_CAMPUS.lat,
  lng: SAMPLE_CAMPUS.lng,
  sample: true,
};

export default function BuyerMapCanvas({
  offers,
  selectedId = null,
  onSelect,
  origin = SAMPLE_ORIGIN,
}: {
  offers: BuyerQuote[];
  selectedId?: string | null;
  onSelect?: (buyerId: string) => void;
  origin?: PlaceOrigin;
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
      center={[origin.lat, origin.lng]}
      zoom={12}
      scrollWheelZoom={false}
      className="recharge-map h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds offers={offers} origin={origin} />
      <CircleMarker
        center={[origin.lat, origin.lng]}
        radius={8}
        pathOptions={{
          color: "#0f5c3d",
          weight: 2,
          fillColor: "#d6f26a",
          fillOpacity: 1,
        }}
      >
        <Popup>
          <p className="font-semibold">{origin.sample ? "Sample campus" : origin.label}</p>
          <p>
            {origin.sample
              ? "Fictional stand-in. Distances are measured from Menlo Park."
              : "Distances are measured from here."}
          </p>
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
            {offer.buyer.address ? <p>{offer.buyer.address}</p> : null}
            <p>
              {formatMiles(offer.distanceMiles)} from {origin.sample ? "the sample campus" : origin.label}
            </p>
            <p className="font-semibold text-forest">
              Estimate {formatCurrency(offer.payout)}. Not a quote.
            </p>
            <p>
              {offer.netPayout == null
                ? "Fees unknown. Net payout is not shown."
                : `Net after fees ${formatCurrency(offer.netPayout)}.`}
            </p>
            {offer.buyer.website ? (
              <p>
                <a href={offer.buyer.website} target="_blank" rel="noreferrer">
                  Website
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
            {offer.buyer.mapUrl ? (
              <p>
                <a href={offer.buyer.mapUrl} target="_blank" rel="noreferrer">
                  OpenStreetMap
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
