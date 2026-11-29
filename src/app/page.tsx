import Link from "next/link";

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
    body: "Local refurbishers and parts buyers want that stock. Schools have no list to send them, so the default path is the landfill.",
  },
];

const STEPS = [
  {
    title: "Log what's retired",
    body: "A teacher or tech lead records the device type, condition, quantity, and a rough value.",
  },
  {
    title: "Match it locally",
    body: "Recharge will pair each entry with refurbishers and parts buyers nearby. That matching view is coming soon.",
  },
  {
    title: "Track the dollars",
    body: "Schools will see offers and payouts instead of a disposal fee. Revenue tracking is coming soon.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
        <div>
          <p className="text-sm font-medium tracking-[0.16em] text-moss uppercase">
            Arbiter Hacks V1 · Rethinking Waste
          </p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Turn your school&apos;s dead tech into dollars, not landfill.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Schools log retired and damaged devices. Recharge is built to match
            that pile with local refurbishers and parts buyers, and to show
            what used to be thrown out.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/log"
              className="inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-lime hover:bg-moss"
            >
              Log a device
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex rounded-full border border-line bg-card px-5 py-2.5 text-sm font-semibold hover:border-forest"
            >
              View the dashboard
            </Link>
          </div>
        </div>
        <ClosetSlip />
      </section>

      <section className="border-y border-line bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-3">
          {PROBLEMS.map((problem) => (
            <article key={problem.number}>
              <p className="font-display text-sm font-semibold text-clay">
                {problem.number}
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold">
                {problem.title}
              </h2>
              <p className="mt-2 leading-relaxed text-muted">{problem.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          How a school uses Recharge
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-3xl border border-line bg-card p-5"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold">
                {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function ClosetSlip() {
  const rows = [
    ["12 laptop chargers", "Damaged", "$180"],
    ["4 Chromebooks", "For parts", "$240"],
    ["1 tablet", "Working", "$60"],
  ];

  return (
    <aside className="rounded-[2rem] border border-line bg-forest p-6 text-paper shadow-[0_24px_60px_-32px_rgba(20,36,28,0.7)]">
      <p className="text-xs font-medium tracking-[0.16em] text-lime uppercase">
        Illustration
      </p>
      <h2 className="mt-3 font-display text-3xl font-semibold text-paper">
        A closet slip
      </h2>
      <p className="mt-2 text-sm text-paper/75">
        Not your inventory. This is the list a school should already have
        before anything goes in a dumpster.
      </p>
      <ul className="mt-6 divide-y divide-white/15">
        {rows.map(([item, condition, value]) => (
          <li key={item} className="flex items-baseline justify-between gap-4 py-3">
            <span>
              <span className="block font-medium">{item}</span>
              <span className="text-sm text-paper/70">{condition}</span>
            </span>
            <span className="font-medium tabular-nums text-lime">{value}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
