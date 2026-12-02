"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { btnPrimary, btnSecondary, container, focusRing } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { listDevices } from "@/lib/devices";
import { downloadDeviceLog } from "@/lib/export-log";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/log", label: "Log" },
  { href: "/offers", label: "Offers" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
] as const;

const MORE = [
  { href: "/matching", label: "Matching" },
  { href: "/revenue", label: "Revenue" },
] as const;

function navClass(active: boolean) {
  return active
    ? `recharge-press inline-flex min-h-11 items-center rounded-lg bg-forest px-3 text-sm font-semibold text-white ${focusRing}`
    : `recharge-press inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink/80 hover:bg-ink/5 ${focusRing}`;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const account = useAccount();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const open = openPath === pathname;
  const sampleMode = !isSupabaseConfigured() || !account.email;
  const signedIn = Boolean(account.email);

  async function signOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function exportLog() {
    setExportNote(null);
    try {
      const devices = await listDevices();
      downloadDeviceLog(devices);
      setExportNote(devices.length === 0 ? "Downloaded an empty log." : "Downloaded the log.");
    } catch (caught) {
      setExportNote(caught instanceof Error ? caught.message : "Could not export the log.");
    }
  }

  function toggleMenu() {
    setOpenPath(open ? null : pathname);
  }

  function closeMenu() {
    setOpenPath(null);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPath(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className={`${container} flex items-center justify-between gap-4 py-3`}>
        <Link
          href="/"
          prefetch
          aria-label="Recharge, home"
          className={`recharge-press inline-flex min-h-11 items-center rounded-lg ${focusRing}`}
        >
          <Logo markSize={34} />
        </Link>
        <div className="hidden items-center gap-2 lg:flex">
          {sampleMode ? (
            <p className="rounded-full bg-lime px-2.5 py-1 text-xs font-semibold text-ink">
              {account.email ? "Signed in · create a school to save there" : "Not signed in · saved in this browser"}
            </p>
          ) : (
            <p className="rounded-full bg-lime px-2.5 py-1 text-xs font-semibold text-ink">
              {account.schoolName ?? "Your school"}
            </p>
          )}
          <button type="button" className={btnSecondary} onClick={() => void exportLog()}>
            Export log
            <span className="sr-only">. School log for district approval. Not a file for buyers.</span>
          </button>
        </div>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={navClass(active)}
              >
                {link.label}
              </Link>
            );
          })}
          {signedIn ? (
            <button type="button" className={`${btnPrimary} ml-2`} onClick={() => void signOut()}>
              Sign out
            </button>
          ) : (
            <Link
              href="/login"
              prefetch
              aria-current={pathname === "/login" ? "page" : undefined}
              className={`${btnPrimary} ml-2`}
            >
              Sign in
            </Link>
          )}
        </nav>
        <button
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-ink/5 lg:hidden ${focusRing}`}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={toggleMenu}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <MenuIcon open={open} />
        </button>
      </div>
      <p className="sr-only" role="status">
        {exportNote}
      </p>
      <nav
        id="site-menu"
        aria-label="Mobile"
        hidden={!open}
        className="border-t border-line lg:hidden"
      >
          <ul className={`${container} flex flex-col gap-1 py-3`}>
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch
                    aria-current={active ? "page" : undefined}
                    className={`${navClass(active)} w-full`}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            {MORE.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch
                    aria-current={active ? "page" : undefined}
                    className={`${navClass(active)} w-full`}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            {sampleMode ? (
              <li className="px-3 py-1 text-xs font-semibold text-ink">
                {account.email ? "Signed in · create a school to save there" : "Not signed in · saved in this browser"}
              </li>
            ) : (
              <li className="px-3 py-1 text-xs font-semibold text-ink">{account.schoolName ?? "Your school"}</li>
            )}
            <li>
              <button type="button" className={`${btnSecondary} w-full`} onClick={() => void exportLog()}>
                Export log
                <span className="sr-only">. School log for district approval. Not a file for buyers.</span>
              </button>
            </li>
            <li className="pt-2">
              {signedIn ? (
                <button type="button" className={`${btnPrimary} w-full`} onClick={() => void signOut()}>
                  Sign out
                </button>
              ) : (
                <Link
                  href="/login"
                  prefetch
                  aria-current={pathname === "/login" ? "page" : undefined}
                  className={`${btnPrimary} w-full`}
                  onClick={closeMenu}
                >
                  Sign in
                </Link>
              )}
            </li>
          </ul>
      </nav>
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {open ? (
        <path
          d="M5 5l10 10M15 5 5 15"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M3.5 6h13M3.5 10h13M3.5 14h13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
