interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  priority?: boolean;
}

export function SummaryCard({
  title,
  value,
  subtitle,
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
  priority = false,
}: SummaryCardProps) {
  return (
    <div className="flex min-h-[clamp(88px,7vw,132px)] items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-[clamp(14px,1.25vw,24px)] py-[clamp(12px,1vw,18px)] shadow-[var(--shadow-card)]">
      <div className="flex min-w-0 flex-col justify-between gap-1">
        <p className="text-[clamp(12.5px,0.8vw,14.5px)] font-medium text-ink-soft">
          {title}
        </p>
        <p className="text-[clamp(22px,1.65vw,30px)] font-semibold leading-[1.1] tracking-[-0.025em] tabular-nums text-ink">
          {value}
        </p>
        <p className="text-[clamp(11.5px,0.75vw,13px)] text-ink-muted">
          {subtitle}
        </p>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc}
        alt={imageAlt}
        width={imageWidth}
        height={imageHeight}
        loading={priority ? "eager" : "lazy"}
        className="ef-illustration-blend h-[clamp(54px,5vw,92px)] w-auto shrink-0 object-contain"
      />
    </div>
  );
}
