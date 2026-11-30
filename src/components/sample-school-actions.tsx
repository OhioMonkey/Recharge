"use client";

import { useState } from "react";
import { btnGhost, btnSecondary } from "@/components/ui";
import {
  clearSampleData,
  loadSampleSchool,
  type SampleSchoolData,
} from "@/lib/sample-school";

export function SampleSchoolActions({
  intent,
  onDone,
}: {
  intent: "load" | "clear";
  onDone: (data: SampleSchoolData) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const label = intent === "load" ? "Load a sample school" : "Clear sample data";

  function run() {
    setError(null);
    try {
      onDone(intent === "load" ? loadSampleSchool() : clearSampleData());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update sample data.");
    }
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        className={intent === "load" ? btnSecondary : btnGhost}
        onClick={run}
      >
        {label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
