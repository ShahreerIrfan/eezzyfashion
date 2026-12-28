"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import {
  STOREFRONT_ROUTES,
  StorefrontCopy,
  StorefrontLang,
} from "./storefront-content";

interface StorefrontHeaderProps {
  lang: StorefrontLang;
  onToggleLang: () => void;
  copy: StorefrontCopy;
}

export function StorefrontHeader({
  lang,
  onToggleLang,
  copy,
}: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const navItems = [
    { href: STOREFRONT_ROUTES.home, label: copy.nav.home, active: true },
    { href: STOREFRONT_ROUTES.saree, label: copy.nav.saree, active: false },
    { href: STOREFRONT_ROUTES.lungi, label: copy.nav.lungi, active: false },
    { href: STOREFRONT_ROUTES.bulkOrders, label: copy.nav.bulkOrders, active: false },
  ];

  return (
    <header className="relative z-30 w-full border-b border-[#ece7df] bg-white">
      <div className="mx-auto flex h-[68px] w-full max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:h-[88px] lg:px-8">
        {/* Left: Dark Forest Green Serif Wordmark */}
        <Link
          href={STOREFRONT_ROUTES.home}
          className="font-serif text-[clamp(21px,1.72vw,29px)] font-bold tracking-[-0.02em] text-[#073c22] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2"
        >
          {copy.brandName}
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Storefront navigation"
          className="hidden items-center gap-[clamp(22px,2.4vw,42px)] lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`relative py-2 text-[clamp(14px,0.95vw,16.5px)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-4 ${
                item.active
                  ? "font-semibold text-[#073c22]"
                  : "font-medium text-[#303640] hover:text-[#073c22]"
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#034b27]"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Right: Language Switcher & Contact Us */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={copy.languageToggleLabel}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#2d4a3a]/45 bg-white px-2.5 text-xs font-medium text-[#303640] transition hover:border-[#034b27] hover:bg-[#faf7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 sm:h-10 sm:px-3.5 sm:text-[13.5px]"
          >
            <span className={lang === "en" ? "font-bold text-[#073c22]" : "text-[#64748B]"}>
              EN
            </span>
            <span className="text-[#94a3b8]" aria-hidden="true">
              |
            </span>
            <span
              className={`font-bengali ${
                lang === "bn" ? "font-bold text-[#073c22]" : "text-[#64748B]"
              }`}
            >
              বাংলা
            </span>
          </button>

          <Link
            href={STOREFRONT_ROUTES.contact}
            className="hidden h-10 items-center justify-center rounded-[7px] bg-[#034b27] px-5 text-[14px] font-semibold text-white transition hover:bg-[#02381d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 sm:inline-flex lg:h-[42px] lg:px-6 lg:text-[14.5px]"
          >
            {copy.contactUs}
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="storefront-mobile-menu"
            aria-label={mobileMenuOpen ? copy.menuCloseLabel : copy.menuOpenLabel}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border border-[#2d4a3a]/35 bg-white text-[#073c22] transition hover:bg-[#faf7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          id="storefront-mobile-menu"
          className="border-t border-[#ece7df] bg-white px-4 pb-5 pt-3 shadow-md sm:px-6 lg:hidden"
        >
          <nav aria-label="Mobile storefront navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={item.active ? "page" : undefined}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] transition ${
                  item.active
                    ? "bg-[#fff5e7] font-semibold text-[#073c22]"
                    : "font-medium text-[#303640] hover:bg-[#faf7f2]"
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#034b27]" aria-hidden="true" />
                )}
              </Link>
            ))}
            <Link
              href={STOREFRONT_ROUTES.contact}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 flex h-11 items-center justify-center rounded-[7px] bg-[#034b27] px-4 text-sm font-semibold text-white transition hover:bg-[#02381d]"
            >
              {copy.contactUs}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
