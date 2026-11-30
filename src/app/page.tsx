import Link from "next/link";
import { JudgeDemoButton } from "@/components/judge-demo-button";
import { MeasuredPanel } from "@/components/measured-panel";
import { SnapPhotoButton } from "@/components/snap-photo-button";
import { btnSecondary, card, container } from "@/components/ui";

const STEPS = [
  {
    title: "Identify it",
    body: "A photo names the model so the closet is not a pile of “laptops.”",
  },
  {
    title: "Clear the data",
    body: "Staff record that student accounts were removed before anything leaves.",
  },
  {
    title: "Decide where it goes",
    body: "Compare nearby listings. A listing is not a quote until the shop agrees.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden pt-16 pb-8 sm:pt-24 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(ellipse_at_top,rgba(214,242,106,0.55),transparent_58%)]"
        />
        <div className={`${container} max-w-3xl`}>
          <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
            One retired Chromebook
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[0.95] font-semibold tracking-tight text-balance text-ink sm:text-6xl">
            Before a school recovers a dollar, someone has to name the device, clear it, and decide where it goes.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            A cart of Chromebooks sits in a closet. The dollar is still hypothetical. Recharge is the record of that
            first batch: the photo, the wipe, the pickup options, and the file the district can keep.
          </p>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <JudgeDemoButton />
            <SnapPhotoButton />
            <Link href="/login" prefetch className={btnSecondary}>
              Start a school account
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Try the demo batch opens one sample Chromebook photo. No account and no API key. Confirm the model and
            condition, record the wipe, compare listings, then export. The clock starts at the photo.
          </p>
        </div>
      </section>

      <section aria-labelledby="path-heading" className="border-t border-line">
        <div className={`${container} py-16`}>
          <h2 id="path-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
            One batch, under a minute
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className={`${card} p-5`}>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="measured-heading" className="border-t border-line">
        <div className={`${container} py-16`}>
          <h2 id="measured-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
            Measured, then projected
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Devices logged, verified reuse, and net payout are counts from the record. Pounds and CO2e stay estimates
            until a scale or a study replaces them.
          </p>
          <MeasuredPanel />
        </div>
      </section>

      <section aria-labelledby="validation-heading" className="border-t border-line">
        <div className={`${container} py-16`}>
          <h2 id="validation-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
            Validation
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            A quote from a refurbisher or a school IT lead belongs here, in their words. None is printed until that
            person says it.
          </p>
          <blockquote className={`${card} mt-8 max-w-2xl p-6`}>
            <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Placeholder</p>
            <p className="mt-3 text-lg leading-relaxed text-ink">Quote pending.</p>
            <footer className="mt-3 text-sm text-muted">Refurbisher or school IT lead. Not invented.</footer>
          </blockquote>
        </div>
      </section>

      <section aria-labelledby="pilot-heading" className="border-t border-line">
        <div className={`${container} py-16 lg:py-20`}>
          <h2 id="pilot-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
            Pilot
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink">
            One school. One refurbisher. One retired batch.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            The first proof is a single closet, not a district rollout. The school identifies the Chromebooks, records
            the wipe, and asks one shop for a real price. The stopwatch and the paid amount are what we keep.
          </p>
        </div>
      </section>
    </>
  );
}
