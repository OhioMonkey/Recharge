import type { ReactNode } from "react";
import { DEMO_DEVICE_INPUT, DEMO_ESTIMATE, DEMO_LABEL, DEMO_POUNDS, DEMO_QUOTES } from "@/lib/demo-device";
import { formatCurrency, formatPounds } from "@/lib/format";

const NEAREST = DEMO_QUOTES.slice(0, 3);
const TOP_OFFER = DEMO_QUOTES[0];

function BrowserChrome({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-[0_24px_70px_-36px_rgba(18,24,22,0.55),0_1px_2px_rgba(18,24,22,0.06)] ring-1 ring-black/5">
      <div className="flex items-center gap-3 border-b border-line bg-[#f7f8f7] px-3 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e1e5e2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e1e5e2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e1e5e2]" />
        </span>
        <span className="mx-auto truncate rounded-md bg-card px-3 py-1 text-[11px] text-muted ring-1 ring-line">
          {url}
        </span>
      </div>
      <div className="bg-paper">{children}</div>
    </div>
  );
}

function PhoneChrome({ children }: { children: ReactNode }) {
  return (
    <div className="w-[220px] rounded-[2rem] bg-[#121816] p-2 shadow-[0_24px_60px_-28px_rgba(18,24,22,0.7)] ring-1 ring-white/10 sm:w-[240px]">
      <div className="overflow-hidden rounded-[1.55rem] bg-paper">
        <div className="flex justify-center bg-paper pt-2" aria-hidden="true">
          <span className="h-4 w-16 rounded-full bg-[#121816]" />
        </div>
        {children}
      </div>
    </div>
  );
}

function ScanPreview() {
  return (
    <div className="relative mt-3 h-28 overflow-hidden rounded-xl bg-[#12382a]">
      <svg viewBox="0 0 200 90" className="h-full w-full" aria-hidden="true">
        <rect x="58" y="18" width="84" height="54" rx="6" fill="#e7f6ee" />
        <rect x="68" y="26" width="64" height="32" rx="3" fill="#0f5c3d" />
        <path d="M86 42c6-10 14-12 20-8 4 8-2 16-10 18-8 1-14-2-10-10Z" fill="#d6f26a" />
      </svg>
      <div className="recharge-scan-line" />
    </div>
  );
}

export function ValueRevealMock({ roomy = false }: { roomy?: boolean }) {
  return (
    <BrowserChrome url="recharge.school/log">
      <div className={`px-6 py-7 sm:px-8 ${roomy ? "sm:py-9 lg:min-h-[240px]" : ""}`}>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-moss uppercase">
          Demo estimate
        </p>
        <p
          className={`mt-2 font-display font-semibold tracking-tight text-ink ${roomy ? "text-4xl leading-none whitespace-nowrap sm:text-5xl" : "text-5xl sm:text-6xl"}`}
        >
          {formatCurrency(DEMO_ESTIMATE.low)}–{formatCurrency(DEMO_ESTIMATE.high)}
        </p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
          This device keeps {formatPounds(DEMO_POUNDS)} out of the landfill.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-white">
            {DEMO_LABEL}
          </span>
          <span className="rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">
            Working · reuse
          </span>
        </div>
      </div>
    </BrowserChrome>
  );
}

export function ScanPhoneMock() {
  return (
    <PhoneChrome>
      <div className="px-3 pt-3 pb-4">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-moss uppercase">Photo</p>
        <p className="mt-1 font-display text-lg leading-none font-semibold text-ink">Reading the device</p>
        <ScanPreview />
        <p className="mt-2 text-[11px] text-muted">
          {DEMO_DEVICE_INPUT.deviceType} · {DEMO_LABEL}
        </p>
      </div>
    </PhoneChrome>
  );
}

function MapMock() {
  return (
    <div className="relative h-40 overflow-hidden bg-[#e7f3ec]">
      <svg viewBox="0 0 320 160" className="h-full w-full" aria-hidden="true">
        <path d="M0 90c40-20 50 20 90 10s40-40 80-20 50 30 80 8 40-16 70 6v66H0Z" fill="#d5eadf" />
        <path d="M20 40c30 16 40-10 70-4s30 24 60 12 40-28 70-8 30 18 50 6" fill="none" stroke="#ffffff" strokeWidth="8" />
        <path d="M10 110c36 8 40-18 78-8s28 22 62 10 48-20 74-6 24 14 46 4" fill="none" stroke="#b7d7c6" strokeWidth="6" />
      </svg>
      {NEAREST.map((quote, index) => (
        <span
          key={quote.buyer.id}
          className={`absolute rounded-full border-2 px-2 py-1 text-[11px] font-bold ${
            ["top-7 left-8", "top-16 left-32", "top-5 right-8"][index]
          } ${index === 0 ? "border-forest bg-lime text-ink" : "border-lime bg-forest text-white"}`}
        >
          {formatCurrency(quote.payout)}
        </span>
      ))}
    </div>
  );
}

export function BuyerMapMock() {
  return (
    <BrowserChrome url="recharge.school/log">
      <MapMock />
      <ul className="divide-y divide-line px-4">
        {NEAREST.map((quote) => (
          <li key={quote.buyer.id} className="flex items-center justify-between py-2.5 text-sm">
            <span>
              <span className="block font-semibold text-ink">{quote.buyer.name}</span>
              <span className="text-xs text-muted">{quote.distanceMiles} mi</span>
            </span>
            <span className="font-semibold text-forest tabular-nums">
              {formatCurrency(quote.payout)}
            </span>
          </li>
        ))}
      </ul>
    </BrowserChrome>
  );
}

export function DashboardMock() {
  return (
    <BrowserChrome url="recharge.school/dashboard">
      <div className="grid grid-cols-2 gap-2 p-4">
        {[
          ["Pounds diverted", "84 lb"],
          ["CO2e avoided", "1.2 t"],
          ["Revenue", formatCurrency(640)],
          ["Reused", "18"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-card px-3 py-3 ring-1 ring-line">
            <p className="text-[10px] font-medium text-muted">{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">{value}</p>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-2 px-4 pt-1 pb-4" aria-hidden="true">
        {[36, 48, 44, 70, 62, 90, 78].map((height, index) => (
          <span
            key={height}
            className="flex-1 rounded-md"
            style={{
              height,
              background: index === 6 ? "#d6f26a" : "#0f5c3d",
            }}
          />
        ))}
      </div>
    </BrowserChrome>
  );
}

export function OfferMock() {
  return (
    <BrowserChrome url="recharge.school/offers">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-ink">
              {DEMO_DEVICE_INPUT.deviceType} · {DEMO_LABEL}
            </p>
            <p className="mt-1 text-xs text-muted">{TOP_OFFER?.buyer.name} · Working</p>
          </div>
          <p className="font-display text-2xl font-semibold text-forest">
            {formatCurrency(TOP_OFFER?.payout ?? 0)}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-ink">
            Offered
          </span>
          <span className="rounded-lg bg-forest px-3 py-1.5 text-[11px] font-semibold text-white">
            Accept offer
          </span>
        </div>
      </div>
    </BrowserChrome>
  );
}

export function ScanCardMock() {
  return (
    <BrowserChrome url="recharge.school/log">
      <div className="p-4">
        <p className="font-display text-2xl font-semibold tracking-tight text-ink">Snap a photo</p>
        <p className="mt-1 text-xs text-muted">Camera first. Correct anything that looks wrong.</p>
        <ScanPreview />
        <div className="mt-3 space-y-2">
          <div className="h-8 rounded-lg bg-card ring-1 ring-line" />
          <div className="h-8 rounded-lg bg-card ring-1 ring-line" />
        </div>
      </div>
    </BrowserChrome>
  );
}

export function HeroShowcase() {
  return (
    <div className="relative mx-auto max-w-5xl lg:pb-56">
      <div className="recharge-rise" style={{ animationDelay: "120ms" }}>
        <ValueRevealMock roomy />
      </div>
      <div className="recharge-float mt-6 flex justify-center lg:absolute lg:top-60 lg:right-1 lg:mt-0">
        <ScanPhoneMock />
      </div>
    </div>
  );
}
