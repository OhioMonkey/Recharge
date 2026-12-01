import type { Metadata } from "next";
import Link from "next/link";
import { JudgeDemoButton } from "@/components/judge-demo-button";
import { MeasuredPanel } from "@/components/measured-panel";
import { HeroShowcase } from "@/components/screen-mocks";
import { ScreenMarquee } from "@/components/screen-marquee";
import { SnapPhotoButton } from "@/components/snap-photo-button";
import { btnGhost, card, container, focusRing } from "@/components/ui";
import { exampleCloset } from "@/lib/example-closet";
import { formatCurrency, formatPounds } from "@/lib/format";

export const metadata: Metadata = {
  title: { absolute: "Recharge: turn your school's old devices into money, not e-waste" },
  description:
    "Recharge helps schools photograph retired Chromebooks, laptops and chargers, record the data wipe, and sell them to nearby refurbishers instead of the landfill.",
};

const closet = exampleCloset();

const heroDemo = [
  "recharge-press inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest px-6 text-base font-semibold text-white shadow-[0_18px_40px_-24px_rgba(15,92,61,0.9)]",
  "hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
  focusRing,
].join(" ");

const heroOnForest = [
  "recharge-press inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-lime px-6 text-base font-semibold text-ink",
  "hover:bg-[#c6e45a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-forest",
].join(" ");

const linkOnForest = [
  "rounded-md font-semibold text-lime underline decoration-lime/40 underline-offset-4",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-forest",
].join(" ");

const STEPS = [
  {
    title: "Name it",
    body: "A photo names the model, so the closet is a list instead of a pile of “laptops.”",
  },
  {
    title: "Clear it",
    body: "Staff record that student accounts were removed before anything leaves the building.",
  },
  {
    title: "Move it",
    body: "Compare nearby shops. A listing becomes a quote when the shop agrees.",
  },
] as const;

const TRUST = [
  {
    title: "Wiped first",
    body: "Staff confirm student accounts were removed before anything leaves the building. Recharge records who confirmed it.",
  },
  {
    title: "A record for the district",
    body: "Serial, asset tag, approver, and pickup receipt stay on the school log. Export it as a file any time.",
  },
  {
    title: "Private by default",
    body: "Serial numbers and asset tags are never shown to a buyer. Shops see only type, brand, model, and condition.",
  },
] as const;

function pluralType(type: string): string {
  const lower = type.toLowerCase();
  return lower.endsWith("s") ? lower : `${lower}s`;
}

function deviceMix(types: readonly string[]): string {
  const labels = types.map(pluralType);
  if (labels.length <= 1) return labels[0] ?? "devices";
  const last = labels[labels.length - 1] ?? "devices";
  return `${labels.slice(0, -1).join(", ")}, and ${last}`;
}

export default function HomePage() {
  const dollars = formatCurrency(closet.estimatedDollars);
  const mix = deviceMix(closet.deviceTypes);

  return (
    <>
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-14 lg:pt-16 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(ellipse_at_top,rgba(214,242,106,0.62),transparent_58%)]"
        />
        <div
          aria-hidden="true"
          className="recharge-float pointer-events-none absolute -top-16 right-[-4rem] -z-10 h-72 w-72 rounded-full bg-lime/70 blur-3xl"
        />
        <div className={`${container} grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10`}>
          <div>
            <p className="recharge-rise inline-flex items-center rounded-full bg-lime px-3 py-1 text-xs font-bold tracking-[0.16em] text-ink uppercase">
              School e-waste, turned into revenue
            </p>
            <h1 className="recharge-rise mt-5 font-display text-[2.7rem] leading-[0.92] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-6xl lg:text-[4.35rem]">
              <span className="relative block w-fit text-forest">
                <span
                  aria-hidden="true"
                  className="recharge-draw absolute inset-x-0 bottom-[0.08em] h-[0.22em] rounded-sm bg-lime"
                />
                <span className="relative">{dollars}</span>
              </span>
              <span className="mt-1 block">is still in the closet.</span>
            </h1>
            <p className="recharge-rise mt-5 max-w-xl text-lg leading-relaxed text-ink" style={{ animationDelay: "80ms" }}>
              Recharge helps schools photograph retired Chromebooks, laptops, and chargers, record the data wipe, and sell them to nearby refurbishers instead of the landfill.
            </p>
            <p className="recharge-rise mt-3 max-w-xl text-base leading-relaxed text-muted" style={{ animationDelay: "100ms" }}>
              Our example school&apos;s cart holds {closet.deviceUnits} devices ({mix}), worth about {dollars}.
            </p>
            <div
              className="recharge-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: "140ms" }}
            >
              <JudgeDemoButton className={heroDemo} />
              <SnapPhotoButton variant="secondary" />
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              No account needed. The demo loads one sample Chromebook photo and walks you from photo to offer.
            </p>
            <Link href="/login" prefetch className={`${btnGhost} mt-2 w-fit`}>
              Start a school account
            </Link>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted">
              Example school and shop prices are sample data from our pricing rules, not live bids.{" "}
              <Link href="/about" prefetch className={`rounded-sm underline underline-offset-4 ${focusRing}`}>
                How the numbers work
              </Link>
            </p>
          </div>
          <div className="recharge-rise min-w-0" style={{ animationDelay: "180ms" }}>
            <p className="mb-4 text-sm font-semibold tracking-[0.14em] text-moss uppercase">
              One Chromebook from the demo
            </p>
            <div aria-hidden="true">
              <HeroShowcase />
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              The same device and price you&apos;ll see when you try the demo.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="impact-heading" className="bg-forest text-white">
        <div className={`${container} py-12 sm:py-14`}>
          <h2 id="impact-heading" className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            A published pile, and one example closet.
          </h2>
          <dl className="mt-8 grid gap-8 sm:grid-cols-3">
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-lime">62 Mt</dt>
              <dd className="mt-3 text-sm leading-relaxed text-white">
                <p>of e-waste generated worldwide in 2022.</p>
                <a
                  href="https://ewastemonitor.info/the-global-e-waste-monitor-2024/"
                  className={`${linkOnForest} inline-flex min-h-11 items-center`}
                  target="_blank"
                  rel="noreferrer"
                >
                  UNITAR Global E-waste Monitor 2024
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-lime">{closet.deviceUnits}</dt>
              <dd className="mt-3 text-sm leading-relaxed text-white">
                devices in our example school&apos;s closet.
              </dd>
            </div>
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-lime">
                {formatPounds(closet.pounds)}
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-white">
                <p>typical weight of that closet, from published device weights.</p>
                <Link href="/about" prefetch className={`${linkOnForest} inline-flex min-h-11 items-center`}>
                  How the factors work
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="preview-heading" className="overflow-hidden py-14 sm:py-16">
        <div className={`${container} mb-8`}>
          <h2 id="preview-heading" className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Photo to pickup
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Snap it, see what it&apos;s worth, compare nearby shops, track the impact, and accept an offer.
          </p>
        </div>
        <ScreenMarquee />
      </section>

      <section aria-labelledby="path-heading" className="border-t border-line">
        <div className={`${container} py-16`}>
          <h2 id="path-heading" className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            One batch, under a minute
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className={`${card} p-5`}>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="measured-heading" className="border-t border-line">
        <div className={`${container} py-16`}>
          <h2 id="measured-heading" className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Saved on this browser
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Everything you log stays in this browser. These start at zero and fill in as you save devices.
          </p>
          <MeasuredPanel />
        </div>
      </section>

      <section aria-labelledby="pilot-heading" className="bg-forest text-white">
        <div className={`${container} py-16 lg:py-20`}>
          <p className="text-sm font-bold tracking-[0.16em] text-lime uppercase">Pilot</p>
          <h2 id="pilot-heading" className="mt-4 max-w-[14ch] font-display text-4xl leading-[1.02] font-semibold tracking-tight sm:text-5xl">
            One school. One closet. One batch.
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white">
            The first proof is a single closet. Name the devices, record the wipe, and ask one shop for a real price.
          </p>
          <ul className="mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
            {TRUST.map((item) => (
              <li key={item.title} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
                <h3 className="font-display text-xl font-semibold text-lime">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white">{item.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <JudgeDemoButton className={heroOnForest} />
          </div>
        </div>
      </section>
    </>
  );
}
