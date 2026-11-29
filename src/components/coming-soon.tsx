import Link from "next/link";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";

export function ComingSoon({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className={`${container} py-16 sm:py-24`}>
      <div className={`${card} mx-auto max-w-3xl p-8 sm:p-10`}>
        <p className="inline-flex rounded-full bg-lime px-3 py-1 text-xs font-bold tracking-wide text-ink uppercase">
          Coming soon
        </p>
        <p className="mt-6 text-sm font-semibold tracking-[0.14em] text-moss uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/log" className={btnPrimary}>
            Log a device
          </Link>
          <Link href="/" className={btnSecondary}>
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
