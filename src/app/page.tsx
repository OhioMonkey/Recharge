import Link from "next/link";
import { HeroShowcase } from "@/components/screen-mocks";
import { ScreenMarquee } from "@/components/screen-marquee";
import { SchoolImpact } from "@/components/school-impact";
import { JudgeDemoButton } from "@/components/judge-demo-button";
import { SnapPhotoButton } from "@/components/snap-photo-button";
import { btnSecondary, container } from "@/components/ui";
import { formatCurrency } from "@/lib/format";

const CLOSET_VALUE = 480;

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden pt-16 pb-8 sm:pt-24 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(ellipse_at_top,rgba(214,242,106,0.55),transparent_58%)]"
        />
        <div className={`${container} text-center`}>
          <p className="recharge-rise text-sm font-semibold tracking-[0.12em] text-moss uppercase sm:tracking-[0.18em]">
            Rethinking school e-waste
          </p>
          <h1 className="recharge-rise mx-auto mt-5 max-w-[14ch] font-display text-[3.15rem] leading-[0.94] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-7xl lg:text-[5.4rem]">
            Turn dead tech into dollars, not landfill.
          </h1>
          <p
            className="recharge-rise mx-auto mt-6 max-w-md text-lg leading-relaxed text-muted"
            style={{ animationDelay: "80ms" }}
          >
            Snap a school device. See the dollars, the buyer, and the waste it never becomes.
          </p>
          <div
            className="recharge-rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: "140ms" }}
          >
            <SnapPhotoButton variant="hero" />
            <JudgeDemoButton />
            <Link href="/login" prefetch className={btnSecondary}>
              Start a school account
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            Photos are compressed before upload. Prices and weights stay labeled as estimates.
          </p>
        </div>
        <div className={`${container} mt-14`} aria-hidden="true">
          <HeroShowcase />
        </div>
      </section>

      <section aria-label="Screens from Recharge" className="py-8 sm:py-14">
        <p className="sr-only">
          Previews of the photo scan, value estimate, buyer map, impact dashboard, and offer status.
        </p>
        <ScreenMarquee />
      </section>

      <section aria-labelledby="mission-heading" className="border-t border-line">
        <div className={`${container} grid gap-14 py-24 md:grid-cols-2 lg:gap-24 lg:py-32`}>
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">Vision</p>
            <h2
              id="mission-heading"
              className="mt-4 max-w-[16ch] font-display text-4xl leading-[1.05] font-semibold tracking-tight text-ink sm:text-5xl"
            >
              A world where no school device ends up in a landfill.
            </h2>
          </div>
          <div className="md:pt-10">
            <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">Mission</p>
            <p className="mt-4 max-w-md text-xl leading-relaxed text-ink">
              Help schools turn retired tech into reuse, revenue, and real environmental impact.
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              Every pound, dollar, and CO2e figure in Recharge is an estimate. The{" "}
              <Link href="/about" prefetch className="font-semibold text-forest underline decoration-forest/30 underline-offset-4">
                about page
              </Link>{" "}
              explains the method and when a photo is a demo estimate.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="impact-heading" className="border-t border-line">
        <div className={`${container} py-20 lg:py-28`}>
          <h2 id="impact-heading" className="sr-only">
            Why the closet matters
          </h2>
          <dl className="grid gap-10 sm:grid-cols-3">
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-ink">62 Mt</dt>
              <dd className="mt-3 max-w-[16rem] text-sm leading-relaxed text-muted">
                of e-waste generated worldwide in 2022. Global E-waste Monitor.
              </dd>
            </div>
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-ink">
                {formatCurrency(CLOSET_VALUE)}
              </dt>
              <dd className="mt-3 max-w-[16rem] text-sm leading-relaxed text-muted">
                sitting in one sample closet. Demo prices, not a live quote.
              </dd>
            </div>
            <div>
              <dt className="font-display text-5xl font-semibold tracking-tight text-ink">Local</dt>
              <dd className="mt-3 max-w-[16rem] text-sm leading-relaxed text-muted">
                Repair shops and electronics recyclers near a school, from OpenStreetMap.
              </dd>
            </div>
          </dl>
          <div className="mt-12">
            <SchoolImpact hiddenWhenEmpty />
          </div>
        </div>
      </section>
    </>
  );
}
