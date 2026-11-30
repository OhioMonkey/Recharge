"use client";

import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import {
  BuyerMapMock,
  DashboardMock,
  OfferMock,
  ScanCardMock,
  ValueRevealMock,
} from "@/components/screen-mocks";

const FORWARD = [
  { key: "scan", Frame: ScanCardMock },
  { key: "value", Frame: ValueRevealMock },
  { key: "map", Frame: BuyerMapMock },
  { key: "impact", Frame: DashboardMock },
  { key: "offer", Frame: OfferMock },
] as const;

const REVERSE = [
  { key: "map", Frame: BuyerMapMock },
  { key: "offer", Frame: OfferMock },
  { key: "scan", Frame: ScanCardMock },
  { key: "value", Frame: ValueRevealMock },
  { key: "impact", Frame: DashboardMock },
] as const;

type Card = (typeof FORWARD)[number];

function readTranslateX(element: HTMLElement): number {
  const value = getComputedStyle(element).transform;
  if (!value || value === "none") return 0;
  return new DOMMatrix(value).m41;
}

function wrapTranslate(value: number, loop: number): number {
  if (loop <= 0) return 0;
  let next = value % loop;
  if (next > 0) next -= loop;
  return next;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function MarqueeRow({
  cards,
  direction,
  speed,
}: {
  cards: readonly Card[];
  direction: "forward" | "reverse";
  speed: number;
}) {
  const windowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef(0);
  const durationRef = useRef(40);
  const dragRef = useRef<{ pointerId: number; startX: number; origin: number } | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const set = setRef.current;
    if (!track || !set) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const apply = () => {
      const shift = set.getBoundingClientRect().width;
      const duration = shift > 0 ? shift / speed : 40;
      loopRef.current = shift;
      durationRef.current = duration;
      track.style.setProperty("--marquee-shift", `${shift}px`);
      track.style.setProperty("--marquee-duration", `${duration}s`);
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(set);
    motion.addEventListener("change", apply);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", apply);
    };
  }, [speed]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const track = trackRef.current;
    const frame = windowRef.current;
    if (!track || !frame || loopRef.current <= 0) return;
    const origin = wrapTranslate(readTranslateX(track), loopRef.current);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, origin };
    frame.classList.add("is-dragging");
    track.style.transform = `translate3d(${origin}px, 0, 0)`;
    frame.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || drag.pointerId !== event.pointerId) return;
    const next = wrapTranslate(drag.origin + (event.clientX - drag.startX), loopRef.current);
    track.style.transform = `translate3d(${next}px, 0, 0)`;
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const track = trackRef.current;
    const frame = windowRef.current;
    dragRef.current = null;
    if (!track) {
      frame?.classList.remove("is-dragging");
      return;
    }
    const loop = loopRef.current;
    const wrapped = wrapTranslate(readTranslateX(track), loop);
    const traveled = loop > 0 ? Math.abs(wrapped) / loop : 0;
    const progress = direction === "reverse" ? 1 - traveled : traveled;
    track.style.animationDelay = `${-progress * durationRef.current}s`;
    track.style.transform = "";
    frame?.classList.remove("is-dragging");
  }

  return (
    <div
      ref={windowRef}
      className="recharge-marquee-window"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div
        ref={trackRef}
        className="recharge-marquee-track"
        data-direction={direction}
        aria-hidden="true"
      >
        <div ref={setRef} className="recharge-marquee-set">
          {cards.map((item) => (
            <div key={item.key} className="recharge-marquee-card">
              <item.Frame />
            </div>
          ))}
        </div>
        <div className="recharge-marquee-set recharge-marquee-copy">
          {cards.map((item) => (
            <div key={`copy-${item.key}`} className="recharge-marquee-card">
              <item.Frame />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScreenMarquee() {
  return (
    <div
      className="recharge-marquee-stage"
      tabIndex={0}
      aria-label="Scrolling previews of Recharge. Motion pauses while this strip is hovered or focused."
    >
      <MarqueeRow cards={FORWARD} direction="forward" speed={46} />
      <MarqueeRow cards={REVERSE} direction="reverse" speed={28} />
    </div>
  );
}
