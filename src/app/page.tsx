import Link from "next/link";
import { Logo } from "@/components/logo";
import { btnAccent, btnPrimary, btnSecondary, card, container } from "@/components/ui";
import { formatCurrency } from "@/lib/format";

const CLOSET = [
  { quantity: 12, item: "laptop chargers", condition: "Damaged", value: 180 },
  { quantity: 4, item: "Chromebooks", condition: "For parts", value: 240 },
  { quantity: 1, item: "tablet", condition: "Working", value: 60 },
];

const CLOSET_UNITS = CLOSET.reduce((sum, row) => sum + row.quantity, 0);
const CLOSET_VALUE = CLOSET.reduce((sum, row) => sum + row.value, 0);

const IMPACT = [
  {
    value: "62 Mt",
    label: "of e-waste generated worldwide in 2022",
    note: "Global E-waste Monitor",
  },
  {
    value: formatCurrency(CLOSET_VALUE),
    label: `sitting in one sample closet of ${CLOSET_UNITS} devices`,
    note: "Demo prices, not a live quote",
  },
  {
    value: "5 buyers",
    label: "in the sample network around Menlo Park",
    note: "Shown when you estimate a device",
  },
];

const STEPS = [
  {
    title: "Log what’s retired",
    body: "Record the type, condition, and how many. Add a photo, brand, model, or serial if you have them. The photo never leaves the browser.",
  },
  {
    title: "See a demo offer",
    body: "Recharge prices the batch with simple rules and lists sample refurbishers and parts buyers nearby, with what each would pay.",
  },
  {
    title: "Keep the record",
    body: "Save the midpoint to the school log. Live payouts and revenue tracking are still on the way.",
  },
];

const PROBLEMS = [
  {
    number: "01",
    title: "Closets fill up",
    body: "Chargers, laptops, and tablets retire every year. Most of them sit in a storage room until someone calls them trash.",
  },
  {
    number: "02",
    title: "Disposal is invisible",
    body: "Once a device leaves the building, the school has no record of what it was, what condition it was in, or what it might have been worth.",
  },
  {
    number: "03",
    title: "Buyers never see it",
    body: "Local refurbishers and parts buyers want that stock. Without a list, the default path is the landfill.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-lime/50 blur-3xl"
        />
        <div
          className={`${container} relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24`}
        >
          <div>
            <Logo markSize={44} textClassName="text-2xl" />
            <p className="mt-6 text-sm font-semibold tracking-[0.16em] text-moss uppercase">
              Arbiter Hacks · Rethinking Waste
            </p>
            <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.05] font-semibold tracking-tight text-balance text-ink sm:text-6xl">
              Turn your school&apos;s dead tech into dollars, not landfill.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Schools log retired and damaged devices. Recharge estimates what
              the pile is worth, shows sample buyers nearby, and keeps a record
              of what used to be thrown out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/log" className={btnPrimary}>
                Log a device
              </Link>
              <Link href="/dashboard" className={btnSecondary}>
                View the dashboard
              </Link>
            </div>
          </div>
          <ClosetSlip />
        </div>
      </section>

      <section aria-labelledby="impact-heading" className="border-y border-line bg-card">
        <div className={`${container} py-16`}>
          <h2
            id="impact-heading"
            className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
          >
            The pile already has a price
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
            Most of that value disappears when a closet gets hauled away. These
            figures mix one published e-waste total with the sample closet on
            this page.
          </p>
          <dl className="mt-8 grid gap-4 md:grid-cols-3">
            {IMPACT.map((stat) => (
              <div key={stat.value} className={`${card} p-5`}>
                <dt className="font-display text-4xl font-semibold tracking-tight text-forest">
                  {stat.value}
                </dt>
                <dd className="mt-3 text-base leading-relaxed text-ink">{stat.label}</dd>
                <dd className="mt-2 text-sm text-muted">{stat.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="how-heading" className={`${container} py-16 lg:py-20`}>
        <h2
          id="how-heading"
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
        >
          How a school uses Recharge
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className={`${card} p-5`}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="why-heading" className="border-t border-line bg-card">
        <div className={`${container} py-16`}>
          <h2
            id="why-heading"
            className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
          >
            Why the closet stays full
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {PROBLEMS.map((problem) => (
              <article key={problem.number}>
                <p className="font-display text-sm font-semibold text-moss">
                  {problem.number}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
                  {problem.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{problem.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-forest text-white">
        <div
          className={`${container} flex flex-col gap-6 py-14 sm:flex-row sm:items-center sm:justify-between`}
        >
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              Ready to price the closet?
            </h2>
            <p className="mt-2 text-white/90">
              Log one device and see a demo resale range, plus sample buyers on
              a map.
            </p>
          </div>
          <Link href="/log" className={btnAccent}>
            Start a log
          </Link>
        </div>
      </section>
    </>
  );
}

function ClosetSlip() {
  return (
    <aside className="rounded-3xl bg-forest p-6 text-white shadow-[0_24px_60px_-32px_rgba(15,40,28,0.7)]">
      <p className="text-xs font-semibold tracking-[0.16em] text-lime uppercase">
        Sample closet
      </p>
      <h2 className="mt-3 font-display text-3xl font-semibold">
        What a storage room is holding
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/90">
        Not your inventory. This is the list a school should already have
        before anything goes in a dumpster.
      </p>
      <ul className="mt-6 divide-y divide-white/15">
        {CLOSET.map((row) => (
          <li
            key={row.item}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <span>
              <span className="block font-medium">
                {row.quantity} {row.item}
              </span>
              <span className="text-sm text-white/85">{row.condition}</span>
            </span>
            <span className="font-semibold tabular-nums text-lime">
              {formatCurrency(row.value)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-white/90">
        {CLOSET_UNITS} devices · {formatCurrency(CLOSET_VALUE)} estimated
      </p>
    </aside>
  );
}
