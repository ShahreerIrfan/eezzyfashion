"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { STOREFRONT_ROUTES, StorefrontLang } from "./storefront-content";
import { SocialLinks } from "./SocialLinks";

const FOOTER_COPY = {
  en: {
    tagline:
      "Trusted wholesale supplier of quality sarees and lungis for Zakat, charitable distribution, and bulk orders across Bangladesh.",
    linksHeading: "Quick Links",
    links: [
      { label: "Home", href: STOREFRONT_ROUTES.home },
      { label: "Wholesale Sarees", href: STOREFRONT_ROUTES.saree },
      { label: "Lungi Collection", href: STOREFRONT_ROUTES.lungi },
      { label: "Bulk Orders", href: STOREFRONT_ROUTES.bulkOrders },
    ],
    dashboardLink: "Team Dashboard",
    contactHeading: "Office & Wholesale Desk",
    addressLabel: "Address",
    address: "Mohakhali DOHS, House No-412, Flat-3/A & 3/B Road No-29, Dhaka-1206",
    hoursLabel: "Business Hours",
    hours: "Saturday – Thursday, 10:00 AM – 6:00 PM",
    copyright: "EezzyFashion. All rights reserved.",
    locationTag: "Dhaka, Bangladesh",
  },
  bn: {
    tagline:
      "যাকাত, দান ও বড় পরিসরে বিতরণের জন্য সমগ্র বাংলাদেশে মানসম্মত শাড়ি ও লুঙ্গির বিশ্বস্ত পাইকারি সরবরাহকারী।",
    linksHeading: "দ্রুত লিংক",
    links: [
      { label: "হোম", href: STOREFRONT_ROUTES.home },
      { label: "পাইকারি শাড়ি", href: STOREFRONT_ROUTES.saree },
      { label: "লুঙ্গি সংগ্রহ", href: STOREFRONT_ROUTES.lungi },
      { label: "বাল্ক অর্ডার", href: STOREFRONT_ROUTES.bulkOrders },
    ],
    dashboardLink: "টিম ড্যাশবোর্ড",
    contactHeading: "অফিস ও পাইকারি যোগাযোগ",
    addressLabel: "ঠিকানা",
    address: "Mohakhali DOHS, House No-412, Flat-3/A & 3/B Road No-29, Dhaka-1206",
    hoursLabel: "অফিস সময়",
    hours: "শনিবার – বৃহস্পতিবার, সকাল ৯:০০ – সন্ধ্যা ৭:০০",
    copyright: "EezzyFashion. সর্বস্বত্ব সংরক্ষিত।",
    locationTag: "ঢাকা, বাংলাদেশ",
  },
} as const;

export function StorefrontFooter({ lang }: { lang: StorefrontLang }) {
  const copy = FOOTER_COPY[lang];
  const isBangla = lang === "bn";

  return (
    <footer
      id="contact"
      className="w-full scroll-mt-[74px] border-t border-[#0d5230] bg-[#073c22] text-white lg:scroll-mt-[90px]"
    >
      <div className="mx-auto w-full max-w-[1460px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              href={STOREFRONT_ROUTES.home}
              className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e4bb]"
            >
              <Image
                src="/images/eezzyfashion-logo.png"
                alt="EezzyFashion"
                width={1000}
                height={561}
                className="h-12 w-auto object-contain sm:h-14"
              />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8E7DF]">
              {copy.tagline}
            </p>
            <div className="mt-5">
              <SocialLinks variant="footer" />
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3">
            <h3
              className={`text-base font-bold text-[#f5e4bb] ${
                isBangla ? "font-bengali" : "font-serif"
              }`}
            >
              {copy.linksHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {copy.links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#D8E7DF] transition hover:text-[#f5e4bb]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1 font-medium text-[#f5e4bb] transition hover:underline"
                >
                  <span>{copy.dashboardLink}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Address & Hours Column */}
          <div className="md:col-span-4">
            <h3
              className={`text-base font-bold text-[#f5e4bb] ${
                isBangla ? "font-bengali" : "font-serif"
              }`}
            >
              {copy.contactHeading}
            </h3>
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#f5e4bb]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BC4B0]">
                    {copy.addressLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#EBF4EF]">
                    {copy.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#f5e4bb]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BC4B0]">
                    {copy.hoursLabel}
                  </p>
                  <p className="mt-0.5 text-[#EBF4EF]">{copy.hours}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#A8C9B8] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {copy.copyright}
          </p>
          <p>{copy.locationTag}</p>
        </div>
      </div>
    </footer>
  );
}
