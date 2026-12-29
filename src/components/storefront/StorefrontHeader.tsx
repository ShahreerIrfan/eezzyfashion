"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogIn, Menu, ShoppingBag, UserPlus, X } from "lucide-react";
import {
  STOREFRONT_ROUTES,
  StorefrontCopy,
  StorefrontCurrentUser,
  StorefrontLang,
} from "./storefront-content";
import { SocialLinks } from "./SocialLinks";
import { useStorefrontCart } from "./useStorefrontCart";
import { CartDrawer } from "./CartDrawer";

interface StorefrontHeaderProps {
  lang: StorefrontLang;
  onToggleLang: () => void;
  copy: StorefrontCopy;
  currentUser?: StorefrontCurrentUser | null;
}

export function StorefrontHeader({
  lang,
  onToggleLang,
  copy,
  currentUser = null,
}: StorefrontHeaderProps) {
  const dashboardHref =
    currentUser?.role === "CUSTOMER" ? "/customer/dashboard" : "/dashboard";
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>(STOREFRONT_ROUTES.home);
  const { totalProducts } = useStorefrontCart();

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
      if (pathname === "/") {
        e.preventDefault();
        setActiveHash("/");
        window.history.pushState(null, "", "/");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    const hashIndex = href.indexOf("#");
    if (hashIndex !== -1) {
      const targetId = href.slice(hashIndex + 1);
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        setActiveHash(href);
        if (pathname === "/") {
          window.history.pushState(null, "", href);
        }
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
            const isActive = pathname === "/" && activeHash === item.href;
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

        {/* Right: Social Icons, Language Switcher, Auth/Dashboard & Contact Us */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden md:block">
            <SocialLinks variant="header" />
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={copy.languageToggleLabel}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#073c22]/30 bg-white/75 px-2.5 text-xs font-medium text-[#303640] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:h-10 sm:px-3 sm:text-[13px]"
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

          {currentUser ? (
            <Link
              href={dashboardHref}
              className="hidden h-10 items-center justify-center gap-1.5 rounded-[7px] bg-[#034b27] px-4 text-[13.5px] font-semibold text-white transition hover:bg-[#02381d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:inline-flex lg:h-[42px] lg:px-5"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>{copy.dashboard}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden h-10 items-center justify-center gap-1.5 rounded-[7px] border border-[#034b27]/45 bg-white/75 px-3.5 text-[13.5px] font-semibold text-[#073c22] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:inline-flex lg:h-[42px] lg:px-4"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.login}</span>
              </Link>
              <Link
                href="/signup"
                className="hidden h-10 items-center justify-center gap-1.5 rounded-[7px] bg-[#034b27] px-4 text-[13.5px] font-semibold text-white transition hover:bg-[#02381d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] sm:inline-flex lg:h-[42px] lg:px-4.5"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.signUp}</span>
              </Link>
            </>
          )}

          <Link
            href={STOREFRONT_ROUTES.contact}
            onClick={(e) => handleNavClick(e, STOREFRONT_ROUTES.contact)}
            className="hidden h-10 items-center justify-center rounded-[7px] border border-[#034b27]/35 bg-[#fff5e7] px-4 text-[13.5px] font-semibold text-[#073c22] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6e9d7] xl:inline-flex lg:h-[42px] lg:px-5"
          >
            {copy.contactUs}
          </Link>

          {/* Cart Drawer Trigger */}
          <button
            id="storefront-cart-trigger"
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open bulk cart (${totalProducts} items)`}
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border border-[#073c22]/30 bg-white/80 text-[#073c22] transition hover:border-[#034b27] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] sm:h-10 sm:w-10"
          >
            <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
            {totalProducts > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#034b27] px-1 text-[10px] font-bold tabular-nums text-white shadow-xs">
                {totalProducts}
              </span>
            )}
          </button>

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
              const isActive = pathname === "/" && activeHash === item.href;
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
            {currentUser ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 flex h-11 items-center justify-center gap-2 rounded-[7px] bg-[#034b27] px-4 text-sm font-semibold text-white transition hover:bg-[#02381d]"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>{copy.dashboard}</span>
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-[7px] border border-[#034b27]/45 bg-white/80 px-4 text-sm font-semibold text-[#073c22] transition hover:bg-white"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.login}</span>
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-[7px] bg-[#034b27] px-4 text-sm font-semibold text-white transition hover:bg-[#02381d]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.signUp}</span>
                </Link>
              </div>
            )}
            <Link
              href={STOREFRONT_ROUTES.contact}
              onClick={(e) => handleNavClick(e, STOREFRONT_ROUTES.contact)}
              className="mt-2 flex h-10 items-center justify-center rounded-[7px] border border-[#034b27]/35 bg-[#fff5e7] px-4 text-sm font-semibold text-[#073c22] transition hover:bg-white"
            >
              {copy.contactUs}
            </Link>
            <div className="mt-3 flex items-center justify-between border-t border-[#e4d3ba] pt-3 md:hidden">
              <span className="text-xs font-medium text-[#505B6B]">Follow us</span>
              <SocialLinks variant="header" />
            </div>
          </nav>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        currentUser={currentUser}
      />
    </header>
  );
}
