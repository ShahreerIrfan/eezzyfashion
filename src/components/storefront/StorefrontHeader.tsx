"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
    <header className="relative z-30 w-full border-b border-[#0d5230] bg-[#073c22] shadow-[0_4px_18px_rgba(7,60,34,0.16)]">
      <div className="mx-auto flex h-[70px] w-full max-w-[1460px] items-center justify-between px-4 sm:px-6 lg:h-[88px] lg:px-10">
        {/* Left: Trimmed EezzyFashion Logo PNG */}
        <Link
          href={STOREFRONT_ROUTES.home}
          aria-label={copy.brandName}
          className="flex shrink-0 items-center transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073c22]"
        >
          <Image
            src="/images/eezzyfashion-logo.png"
            alt={copy.brandName}
            width={1000}
            height={561}
            priority
            className="h-9 w-auto object-contain sm:h-11 lg:h-12"
          />
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Storefront navigation"
          className="hidden items-center gap-[clamp(24px,2.4vw,44px)] lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`relative py-2 text-[15.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb] focus-visible:ring-offset-4 focus-visible:ring-offset-[#073c22] ${
                item.active
                  ? "font-semibold text-white"
                  : "font-medium text-white/80 hover:text-white"
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#f5e4bb]"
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
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-white/25 bg-white/10 px-2.5 text-xs font-medium text-white transition hover:border-[#f5e4bb]/70 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073c22] sm:h-10 sm:px-3.5 sm:text-[13.5px]"
          >
            <span className={lang === "en" ? "font-bold text-[#f5e4bb]" : "text-white/70"}>
              EN
            </span>
            <span className="text-white/40" aria-hidden="true">
              |
            </span>
            <span
              className={`font-bengali ${
                lang === "bn" ? "font-bold text-[#f5e4bb]" : "text-white/70"
              }`}
            >
              বাংলা
            </span>
          </button>

          <Link
            href={STOREFRONT_ROUTES.contact}
            className="hidden h-10 items-center justify-center rounded-[7px] bg-[#f5e4bb] px-5 text-[14px] font-semibold text-[#073c22] transition hover:bg-[#edd7a0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073c22] sm:inline-flex lg:h-[42px] lg:px-6 lg:text-[14.5px]"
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border border-white/25 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb] lg:hidden"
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
          className="border-t border-[#0d5230] bg-[#052d19] px-4 pb-5 pt-3 shadow-lg sm:px-6 lg:hidden"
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
                    ? "bg-white/10 font-semibold text-white"
                    : "font-medium text-white/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f5e4bb]" aria-hidden="true" />
                )}
              </Link>
            ))}
            <Link
              href={STOREFRONT_ROUTES.contact}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 flex h-11 items-center justify-center rounded-[7px] bg-[#f5e4bb] px-4 text-sm font-semibold text-[#073c22] transition hover:bg-[#edd7a0]"
            >
              {copy.contactUs}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
