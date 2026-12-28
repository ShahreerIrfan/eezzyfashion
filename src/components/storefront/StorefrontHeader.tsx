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
import { SocialLinks } from "./SocialLinks";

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
  const [activeHref, setActiveHref] = useState<string>(STOREFRONT_ROUTES.home);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const navItems = [
    { href: STOREFRONT_ROUTES.home, label: copy.nav.home },
    { href: STOREFRONT_ROUTES.saree, label: copy.nav.saree },
    { href: STOREFRONT_ROUTES.lungi, label: copy.nav.lungi },
    { href: STOREFRONT_ROUTES.bulkOrders, label: copy.nav.bulkOrders },
  ];

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    setMobileMenuOpen(false);
    if (href === "/") {
      e.preventDefault();
      setActiveHref(href);
      window.history.pushState(null, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const hashIndex = href.indexOf("#");
    if (hashIndex !== -1) {
      const targetId = href.slice(hashIndex + 1);
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        setActiveHref(href);
        window.history.pushState(null, "", href);
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e4d3ba] bg-[#f6e9d7]/95 shadow-[0_2px_10px_rgba(7,60,34,0.06)] backdrop-blur-sm">
      <div className="mx-auto flex h-[74px] w-full max-w-[1460px] items-center justify-between px-4 sm:px-6 lg:h-[90px] lg:px-10">
        {/* Left: Larger Trimmed EezzyFashion Logo PNG */}
        <Link
          href={STOREFRONT_ROUTES.home}
          aria-label={copy.brandName}
          className="flex shrink-0 items-center transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7]"
        >
          <Image
            src="/images/eezzyfashion-logo.png"
            alt={copy.brandName}
            width={1000}
            height={561}
            priority
            className="h-12 w-auto object-contain sm:h-14 lg:h-[66px]"
          />
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Storefront navigation"
          className="hidden items-center gap-[clamp(24px,2.4vw,44px)] lg:flex"
        >
          {navItems.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-2 text-[15.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f6e9d7] ${
                  isActive
                    ? "font-semibold text-[#073c22]"
                    : "font-medium text-[#303640] hover:text-[#073c22]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#034b27]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Social Icons, Language Switcher & Contact Us */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <SocialLinks variant="header" />
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={copy.languageToggleLabel}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#073c22]/30 bg-white/75 px-2.5 text-xs font-medium text-[#303640] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:h-10 sm:px-3.5 sm:text-[13.5px]"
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
            className="hidden h-10 items-center justify-center rounded-[7px] bg-[#034b27] px-5 text-[14px] font-semibold text-white transition hover:bg-[#02381d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:inline-flex lg:h-[42px] lg:px-6 lg:text-[14.5px]"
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border border-[#073c22]/30 bg-white/75 text-[#073c22] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] lg:hidden"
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
          className="border-t border-[#e4d3ba] bg-[#f6e9d7] px-4 pb-5 pt-3 shadow-lg sm:px-6 lg:hidden"
        >
          <nav aria-label="Mobile storefront navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] transition ${
                    isActive
                      ? "bg-white/60 font-semibold text-[#073c22]"
                      : "font-medium text-[#303640] hover:bg-white/40 hover:text-[#073c22]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#034b27]" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
            <Link
              href={STOREFRONT_ROUTES.contact}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 flex h-11 items-center justify-center rounded-[7px] bg-[#034b27] px-4 text-sm font-semibold text-white transition hover:bg-[#02381d]"
            >
              {copy.contactUs}
            </Link>
            <div className="mt-3 flex items-center justify-between border-t border-[#e4d3ba] pt-3 sm:hidden">
              <span className="text-xs font-medium text-[#505B6B]">Follow us</span>
              <SocialLinks variant="header" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
