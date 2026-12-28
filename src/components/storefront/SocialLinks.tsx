import { STOREFRONT_SOCIAL_LINKS } from "./storefront-content";

interface SocialLinksProps {
  variant: "header" | "footer";
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function SocialLinks({ variant }: SocialLinksProps) {
  const linkClass =
    variant === "header"
      ? "inline-flex h-9 w-9 items-center justify-center rounded-[7px] border border-[#073c22]/25 bg-white/65 text-[#073c22] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] sm:h-10 sm:w-10"
      : "inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/20 bg-white/10 text-[#f5e4bb] transition hover:border-[#f5e4bb] hover:bg-[#f5e4bb] hover:text-[#073c22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb]";

  return (
    <div className="flex items-center gap-2">
      <a
        href={STOREFRONT_SOCIAL_LINKS.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="EezzyFashion on Facebook"
        className={linkClass}
      >
        <FacebookIcon className="h-4 w-4" />
      </a>
      <a
        href={STOREFRONT_SOCIAL_LINKS.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="EezzyFashion on Instagram"
        className={linkClass}
      >
        <InstagramIcon className="h-4 w-4" />
      </a>
    </div>
  );
}
