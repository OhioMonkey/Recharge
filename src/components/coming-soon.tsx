import Link from "next/link";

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
    <div className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
      <p className="inline-flex rounded-full bg-lime px-3 py-1 text-sm font-semibold text-ink">
        Coming soon
      </p>
      <p className="mt-6 text-sm font-medium tracking-[0.14em] text-moss uppercase">
        {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        {description}
      </p>
      <Link
        href="/log"
        className="mt-8 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-lime hover:bg-moss"
      >
        Log a device in the meantime
      </Link>
    </div>
  );
}
