import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not part of Recharge. Snap a device or go back home.",
};

export default function NotFound() {
  return (
    <div className={`${container} py-16 sm:py-24`}>
      <div className={`${card} mx-auto max-w-xl px-6 py-12 text-center sm:px-10`}>
        <div className="mx-auto w-fit">
          <Logo markSize={48} textClassName="text-2xl" />
        </div>
        <p className="mt-8 text-sm font-semibold tracking-[0.14em] text-moss uppercase">
          Page not found
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance text-ink">
          This page is not in the closet.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
          The link may be out of date. Snap a retired device, or go back to the start.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/log" prefetch className={btnPrimary}>
            <CameraIcon />
            Snap a photo
          </Link>
          <Link href="/" prefetch className={btnSecondary}>
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}

function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M7.2 5.2 8.1 3.8h3.8l.9 1.4H15a1.5 1.5 0 0 1 1.5 1.5v7.2A1.5 1.5 0 0 1 15 15.4H5A1.5 1.5 0 0 1 3.5 13.9V6.7A1.5 1.5 0 0 1 5 5.2h2.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="10" cy="10.2" r="2.3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
