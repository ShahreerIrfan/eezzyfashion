import { STOREFRONT_SOCIAL_LINKS } from "./storefront-content";

interface SocialLinksProps {
  variant: "header" | "footer";
}

function FacebookBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M15.12 12.95l.47-3.07h-2.95V7.89c0-.84.41-1.66 1.73-1.66h1.34V3.62s-1.22-.21-2.38-.21c-2.43 0-4.02 1.47-4.02 4.14v2.33H6.62v3.07h2.69v7.42c.54.09 1.1.13 1.67.13s1.13-.04 1.67-.13v-7.42h2.47z"
      />
    </svg>
  );
}

function InstagramBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ig-brand-grad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="url(#ig-brand-grad)" />
      <path
        fill="#FFFFFF"
        d="M12 6.86A5.14 5.14 0 1 0 17.14 12 5.14 5.14 0 0 0 12 6.86zm0 8.48A3.34 3.34 0 1 1 15.34 12 3.34 3.34 0 0 1 12 15.34zm6.54-8.68a1.2 1.2 0 1 1-1.2-1.2 1.2 1.2 0 0 1 1.2 1.2z"
      />
      <path
        fill="#FFFFFF"
        d="M16.95 4.2H7.05A2.85 2.85 0 0 0 4.2 7.05v9.9a2.85 2.85 0 0 0 2.85 2.85h9.9a2.85 2.85 0 0 0 2.85-2.85v-9.9a2.85 2.85 0 0 0-2.85-2.85zm1.12 12.75a1.12 1.12 0 0 1-1.12 1.12H7.05a1.12 1.12 0 0 1-1.12-1.12V7.05a1.12 1.12 0 0 1 1.12-1.12h9.9a1.12 1.12 0 0 1 1.12 1.12v9.9z"
      />
    </svg>
  );
}

export function SocialLinks({ variant }: SocialLinksProps) {
  const wrapperClass =
    variant === "header"
      ? "inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] sm:h-9 sm:w-9"
      : "inline-flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb]";

  return (
    <div className="flex items-center gap-2.5">
      <a
        href={STOREFRONT_SOCIAL_LINKS.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="EezzyFashion on Facebook"
        className={wrapperClass}
      >
        <FacebookBrandIcon className="h-7 w-7" />
      </a>
      <a
        href={STOREFRONT_SOCIAL_LINKS.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="EezzyFashion on Instagram"
        className={wrapperClass}
      >
        <InstagramBrandIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
