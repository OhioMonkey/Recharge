export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="max-w-2xl">
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
        {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>
    </header>
  );
}
