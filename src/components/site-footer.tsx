"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { container, focusRing } from "@/components/ui";

const LINKS = [
  { href: "/log", label: "Log a device" },
  { href: "/offers", label: "Offers" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
  { href: "/matching", label: "Matching" },
  { href: "/revenue", label: "Revenue" },
  { href: "/login", label: "Sign in" },
] as const;

export function SiteFooter() {
  const pathname = usePathname();

  return (
    <footer className="mt-auto border-t border-line bg-card">
      <div
        className={`${container} flex flex-col gap-8 py-8 sm:flex-row sm:items-start sm:justify-between`}
      >
        <div className="max-w-sm">
          <Logo markSize={28} textClassName="text-lg" />
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A world where no school device ends up in a landfill.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch
              aria-current={pathname === link.href ? "page" : undefined}
              className={`recharge-press inline-flex min-h-11 min-w-11 items-center rounded-md text-sm font-medium text-ink hover:text-forest ${focusRing}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <p className={`${container} py-4 text-sm text-muted`}>
          Rethinking school e-waste
        </p>
      </div>
    </footer>
  );
}
