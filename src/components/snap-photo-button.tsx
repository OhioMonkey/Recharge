"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { btnAccent, btnPrimary, focusRing } from "@/components/ui";
import { stagePhotoForLog } from "@/lib/photo-handoff";

const fileFocus =
  "has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-paper";

const heroButton = `recharge-press inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-forest px-6 py-3.5 text-base font-semibold text-white shadow-[0_18px_40px_-24px_rgba(15,92,61,0.85)] hover:bg-moss sm:w-auto ${focusRing} ${fileFocus} has-[:focus-visible]:ring-lime`;

const secondaryButton = `recharge-press inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card px-6 text-base font-semibold text-ink shadow-sm hover:border-forest/30 hover:bg-forest/5 sm:w-auto ${focusRing} ${fileFocus} has-[:focus-visible]:ring-forest`;

export function SnapPhotoButton({
  variant = "primary",
  label = "Snap a photo",
}: {
  variant?: "primary" | "accent" | "hero" | "secondary";
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    router.prefetch("/log");
  }, [router]);
  const [error, setError] = useState<string | null>(null);
  const className =
    variant === "hero"
      ? heroButton
      : variant === "accent"
        ? `${btnAccent} ${fileFocus} has-[:focus-visible]:ring-lime`
        : variant === "secondary"
          ? secondaryButton
          : `${btnPrimary} ${fileFocus} has-[:focus-visible]:ring-forest`;

  async function onFile(file: File | undefined) {
    if (!file || busy) return;
    setError(null);
    setBusy(true);
    try {
      await stagePhotoForLog(file);
      router.push("/log");
    } catch (caught) {
      setBusy(false);
      setError(caught instanceof Error ? caught.message : "Could not use that photo.");
    }
  }

  return (
    <div className={variant === "hero" || variant === "secondary" ? "w-full sm:w-auto" : undefined}>
      <label className={className}>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void onFile(file);
          }}
        />
        <CameraIcon />
        {busy ? "Preparing the photo…" : label}
      </label>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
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
