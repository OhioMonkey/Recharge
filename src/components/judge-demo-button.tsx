"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnPrimary } from "@/components/ui";
import { startBatchTimer } from "@/lib/batch-timer";
import { stagePhotoForLog } from "@/lib/photo-handoff";

/** Loads one sample Chromebook photo and opens the log. No account and no API key. */
export function JudgeDemoButton({ className = btnPrimary }: { className?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div>
      <button
        type="button"
        className={className}
        disabled={pending}
        onClick={() => {
          setError(null);
          setPending(true);
          void (async () => {
            try {
              const response = await fetch("/demo/dell-chromebook-working.jpg");
              if (!response.ok) throw new Error("The sample Chromebook photo did not load.");
              const blob = await response.blob();
              const file = new File([blob], "dell-chromebook-working.jpg", {
                type: blob.type || "image/jpeg",
              });
              startBatchTimer();
              await stagePhotoForLog(file);
              router.push("/log");
            } catch (caught) {
              setPending(false);
              setError(caught instanceof Error ? caught.message : "Could not start the demo batch.");
            }
          })();
        }}
      >
        {pending ? "Opening the Chromebook…" : "Try the demo batch"}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
