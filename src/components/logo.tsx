type LogoProps = {
  markSize?: number;
  wordmark?: boolean;
  tone?: "default" | "inverse";
  decorative?: boolean;
  className?: string;
  textClassName?: string;
};

export function Logo({
  markSize = 32,
  wordmark = true,
  tone = "default",
  decorative = false,
  className,
  textClassName = "text-xl",
}: LogoProps) {
  const textTone = tone === "inverse" ? "text-white" : "text-ink";
  const label = !wordmark && !decorative ? "Recharge" : undefined;

  return (
    <span
      className={`inline-flex items-center gap-2.5 ${className ?? ""}`}
      aria-hidden={decorative ? true : undefined}
      aria-label={label}
    >
      <LogoMark size={markSize} />
      {wordmark ? (
        <span
          className={`font-display leading-none font-semibold tracking-tight ${textTone} ${textClassName}`}
        >
          Recharge
        </span>
      ) : null}
    </span>
  );
}

export function LogoMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className ?? ""}`}
    >
      <rect width="32" height="32" rx="8" fill="#0F5C3D" />
      <path
        fill="#E7F6EE"
        d="M16 5.6c.6 0 6.4 3.6 8.2 9.4 1.6 5.2-1.8 11.2-8.2 11.6-6.4-.4-9.8-6.4-8.2-11.6C9.6 9.2 15.4 5.6 16 5.6Z"
      />
      <path
        fill="#D6F26A"
        d="M17.2 10.1 12.5 16.8h3.3l-.9 5.5 5.3-7.3h-3.4l.4-4.9Z"
      />
    </svg>
  );
}
