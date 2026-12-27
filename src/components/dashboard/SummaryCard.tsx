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
    <div className="flex min-h-[clamp(124px,10.1vw,194px)] items-center justify-between gap-4 rounded-[clamp(12px,0.95vw,18px)] border border-line bg-surface px-[clamp(18px,1.77vw,34px)] py-[clamp(16px,1.4vw,26px)] shadow-[var(--shadow-card)]">
      <div className="flex min-w-0 flex-col justify-between gap-1.5 sm:gap-2">
        <p className="text-[clamp(14px,1.05vw,20px)] font-medium text-ink-soft">
          {title}
        </p>
        <p className="text-[clamp(28px,2.24vw,43px)] font-semibold leading-[1.1] tracking-[-0.025em] tabular-nums text-ink">
          {value}
        </p>
        <p className="text-[clamp(12.5px,0.94vw,18px)] text-ink-muted">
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
        className="ef-illustration-blend h-[clamp(76px,7.2vw,138px)] w-auto shrink-0 object-contain"
      />
    </div>
  );
}
