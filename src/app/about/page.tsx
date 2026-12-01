import type { Metadata } from "next";
import Link from "next/link";
import { container, focusRing } from "@/components/ui";
import { DEVICE_WEIGHT_LBS, RECYCLE_SHARE, REUSE_CO2E_KG } from "@/lib/impact";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why Recharge exists, how a school uses it, and how the weight, CO2e, and photo estimates are calculated.",
};

const STEPS = [
  {
    title: "Snap or type a device",
    body: "A photo is compressed in the browser and sent to a vision model when credentials exist. The form fills in with the result so a person can correct it. If the photo cannot be read, and the file name does not name a device, Recharge shows a labeled sample estimate instead of guessing a brand or model.",
  },
  {
    title: "See dollars and pounds",
    body: "The resale range comes from simple type, brand, model, and condition rules. It is a demo estimate, not a live bid. Beside it, a typical weight says how many pounds that batch keeps out of a landfill.",
  },
  {
    title: "Request an offer",
    body: "Search a ZIP or use your location to see real electronics recyclers, repair shops, and computer shops from OpenStreetMap. Request offer saves the device and an offer that starts at requested. On the offers page you can simulate the reply, then accept, mark picked up, and mark paid. Accepted and paid offers become dashboard revenue.",
  },
];

const WEIGHTS = Object.entries(DEVICE_WEIGHT_LBS);

export default function AboutPage() {
  return (
    <div className={`${container} py-16 lg:py-24`}>
      <header className="max-w-3xl">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">About</p>
        <h1 className="mt-4 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance text-ink sm:text-6xl">
          Retired school tech should become reuse, revenue, and a lighter landfill.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          Vision: a world where no school device ends up in a landfill. Mission:
          help schools turn retired tech into reuse, revenue, and real environmental impact.
        </p>
      </header>

      <section aria-labelledby="problem-heading" className="mt-20 max-w-3xl">
        <h2 id="problem-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          The problem
        </h2>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted">
          <p>
            Schools retire chargers, laptops, tablets, and monitors every year. Most of
            that pile sits in a closet until it is called trash. Once it leaves the
            building, there is no record of what it was, what condition it was in, or
            what a refurbisher would have paid.
          </p>
          <p>
            The UNITAR Global E-waste Monitor 2024 reported 62 million tonnes of e-waste
            generated in 2022. A school closet is a small slice of that, and it is a
            slice someone on campus can actually redirect.
          </p>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mt-20">
        <h2 id="how-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          How it works
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-card p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">
          <Link
            href="/log"
            className={`inline-flex min-h-11 items-center font-semibold text-forest underline ${focusRing}`}
          >
            Snap a photo
          </Link>{" "}
          to try the path. Shops on the map come from OpenStreetMap. If that lookup fails, the map labels a fictional Menlo Park sample.
        </p>
      </section>

      <section aria-labelledby="method-heading" className="mt-20 max-w-3xl">
        <h2 id="method-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          Impact methodology
        </h2>
        <div className="mt-5 space-y-4 leading-relaxed text-muted">
          <p>
            Pounds diverted use a typical weight for the device type, multiplied by
            quantity. They are not a scale reading of the photographed unit. Sources are
            rounded midpoints of commonly published product weights: education laptops
            often fall around 3–5 lb, tablets near 1 lb, phones near 6–8 ounces, and
            22–24 inch LED monitors with a stand around 6–12 lb. EPA&apos;s electronics
            donation guidance treats computers as their own category and prefers reuse
            for working devices.
          </p>
          <p>
            Avoided CO2e is an order-of-magnitude factor, in kilograms, for keeping a
            working device in use instead of buying a new one. Published notebook life
            cycle assessments commonly put manufacturing in the low hundreds of kilograms
            of CO2e. Smaller devices are scaled down from that. Recycling is credited at{" "}
            {Math.round(RECYCLE_SHARE * 100)}% of the reuse factor, because material
            recovery avoids much less than skipping a new purchase. Unknown condition
            uses the recycling credit. EPA does not publish one official per-device CO2e
            number, so this split is labeled an estimate everywhere it appears.
          </p>
          <p>
            Working devices count as reuse. Damaged, for parts, and unknown count as
            recycling. Dashboard revenue is the sum of offers marked accepted, picked
            up, or paid. The dollar range on a device is a separate demo price from
            type, brand, model, and condition rules.
          </p>
        </div>
        <div className="mt-8 max-w-full overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Typical weight and reuse CO2e factors by device type
            </caption>
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Device
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Typical weight
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Reuse CO2e
                </th>
              </tr>
            </thead>
            <tbody>
              {WEIGHTS.map(([type, pounds]) => (
                <tr key={type} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 font-medium text-ink">
                    {type}
                  </th>
                  <td className="px-4 py-3 tabular-nums">{pounds} lb</td>
                  <td className="px-4 py-3 tabular-nums">{REUSE_CO2E_KG[type]} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="ai-heading" className="mt-20 max-w-3xl">
        <h2 id="ai-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          AI disclosure
        </h2>
        <div className="mt-5 space-y-4 leading-relaxed text-muted">
          <p>
            Photo identification uses the Vercel AI SDK. The server route calls a vision
            model through the Vercel AI Gateway with structured output. The default model
            is <span className="text-ink">google/gemini-2.5-flash</span>, which accepts
            images. Set <span className="text-ink">AI_GATEWAY_MODEL</span> to another
            gateway model id if you want a different one.
          </p>
          <p>
            On Vercel, the gateway authenticates with OIDC. Locally, set{" "}
            <span className="text-ink">AI_GATEWAY_API_KEY</span>. The key is never written
            into the repository. If the key is missing, or the call fails, Recharge does
            not invent a device. You get a sample estimate labeled as AI identification
            unavailable, unless the file name itself names a type or brand.
          </p>
          <p>
            A model answer is a guess: device type, brand, model, estimated year, visible
            condition, and a confidence fraction. The form is filled in so a person can
            correct it. The dollar range is not from the model. Buyer replies on the
            offers page are simulated. AI coding tools were also used to help build this
            app.
          </p>
        </div>
      </section>
    </div>
  );
}
