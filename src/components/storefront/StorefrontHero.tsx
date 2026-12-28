"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  STOREFRONT_ROUTES,
  StorefrontCopy,
  StorefrontLang,
} from "./storefront-content";

interface StorefrontHeroProps {
  lang: StorefrontLang;
  copy: StorefrontCopy;
}

export function StorefrontHero({ lang, copy }: StorefrontHeroProps) {
  const isBangla = lang === "bn";

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex w-full items-center overflow-hidden bg-[#fff5e7] lg:min-h-[calc(100svh-90px)]"
    >
      {/* Decorative Background */}
      <Image
        src="/images/hero-background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none select-none object-cover object-center"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1460px] flex-col items-center justify-between gap-5 px-4 pb-6 pt-5 sm:gap-7 sm:px-6 sm:py-9 lg:flex-row lg:items-center lg:gap-6 lg:px-10 lg:py-8">
        {/* Left Text Column (~44% on desktop) */}
        <div className="w-full max-w-[640px] lg:w-[44%] lg:max-w-none lg:pr-4">
          <div className="inline-flex items-center rounded-[5px] bg-[#f5e4bb] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.075em] text-[#073c22] sm:px-3.5 sm:py-1.5 sm:text-[13px]">
            {copy.hero.badge}
          </div>

          <h1
            id="hero-heading"
            className={`mt-3 font-bold text-[#073c22] sm:mt-5 ${
              isBangla
                ? "font-bengali text-[clamp(28px,4vw,64px)] leading-[1.18] tracking-[-0.01em]"
                : "font-serif text-[clamp(32px,4.8vw,78px)] leading-[1.06] tracking-[-0.02em]"
            }`}
          >
            <span className="block">{copy.hero.headingLine1}</span>
            <span className="block">{copy.hero.headingLine2}</span>
          </h1>

          <p className="mt-2.5 max-w-[530px] text-[14.5px] font-normal leading-[1.5] text-[#303640] sm:mt-5 sm:text-[clamp(15.5px,1.2vw,20px)]">
            {copy.hero.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-4">
            <Link
              href={STOREFRONT_ROUTES.exploreCollection}
              className="group inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[7px] bg-[#034b27] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(3,75,39,0.35)] transition hover:bg-[#02381d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff5e7] sm:min-h-[50px] sm:gap-2.5 sm:px-7 sm:py-3 sm:text-[16px]"
            >
              <span>{copy.hero.exploreCta}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 sm:h-4.5 sm:w-4.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              href={STOREFRONT_ROUTES.bulkQuote}
              className="inline-flex min-h-[42px] items-center justify-center rounded-[7px] border-[1.5px] border-[#034b27]/70 bg-white/55 px-4 py-2.5 text-[13.5px] font-semibold text-[#073c22] transition hover:border-[#034b27] hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#034b27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff5e7] sm:min-h-[50px] sm:px-7 sm:py-3 sm:text-[16px]"
            >
              {copy.hero.quoteCta}
            </Link>
          </div>
        </div>

        {/* Right Product Composition (~56% on desktop) */}
        <div className="relative w-full max-w-[380px] sm:max-w-[560px] lg:w-[56%] lg:max-w-none">
          <div className="relative mx-auto aspect-[16/9.8] w-full lg:aspect-[16/10]">
            {/* Rear-left: Five-saree bundle */}
            <div className="absolute left-[0%] top-[0%] z-10 w-[76%] sm:left-[2%] sm:w-[76%] lg:left-[0%] lg:top-[0%] lg:w-[78%]">
              <Image
                src="/images/saree-bundle.webp"
                alt={copy.hero.sareeAlt}
                width={1536}
                height={1024}
                priority
                sizes="(max-width: 1024px) 78vw, 44vw"
                className="h-auto w-full object-contain drop-shadow-[0_18px_22px_rgba(32,20,8,0.18)]"
              />
            </div>

            {/* Front bottom-right: Five-lungi bundle */}
            <div className="absolute bottom-[0%] right-[0%] z-20 w-[55%] sm:right-[1%] sm:w-[54%] lg:bottom-[0%] lg:right-[0%] lg:w-[56%]">
              <Image
                src="/images/lungi-bundle.webp"
                alt={copy.hero.lungiAlt}
                width={1448}
                height={1086}
                priority
                sizes="(max-width: 1024px) 56vw, 31vw"
                className="h-auto w-full object-contain drop-shadow-[0_16px_20px_rgba(18,16,12,0.24)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
