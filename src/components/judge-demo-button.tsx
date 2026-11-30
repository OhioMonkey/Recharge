"use client";

import { useRouter } from "next/navigation";
import { btnSecondary } from "@/components/ui";
import { loadSampleSchool } from "@/lib/sample-school";
import { useState } from "react";

/** One click loads the fictional school so a judge can walk the product with no keys. */
export function JudgeDemoButton({ className = btnSecondary }: { className?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        className={className}
        onClick={() => {
          try {
            loadSampleSchool();
            router.push("/dashboard");
          } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not load the demo.");
          }
        }}
      >
        Try the 2-minute demo
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
