"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/log", label: "Log a device" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/matching", label: "Matching" },
  { href: "/revenue", label: "Revenue" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span
            className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lime"
            aria-hidden="true"
          >
            <BatteryMark />
          </span>
          <span className="font-display text-xl leading-none font-semibold tracking-tight">
            Recharge
          </span>
        </Link>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "rounded-full bg-forest px-3 py-1.5 text-sm font-medium text-lime"
                    : "rounded-full px-3 py-1.5 text-sm font-medium text-ink/80 hover:bg-ink/5"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function BatteryMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect
        x="2"
        y="5"
        width="13"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M16 8h1.2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H16" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 10h3.2M8.2 8.4 6.4 12.2h2.4L7.2 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
