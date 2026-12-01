const STEPS = ["Photo", "Estimate", "Pick a shop", "Request offer", "See the impact"] as const;

/** A five-step progress strip so a first-time visitor always knows the next move. */
export function DemoSteps({ current }: { current: number }) {
  return (
    <nav aria-label="Demo progress" className="mt-8">
      <ol className="flex flex-wrap gap-2 text-sm">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const done = step < current;
          const active = step === current;
          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 font-semibold ${
                active
                  ? "bg-forest text-white"
                  : done
                    ? "bg-forest-soft text-forest"
                    : "bg-card text-muted ring-1 ring-line"
              }`}
            >
              <span aria-hidden="true">{done ? "✓" : step}</span>
              {label}
              {done ? <span className="sr-only"> (done)</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
