"use client";

import { CheckCircle2, Package, Tags, Truck } from "lucide-react";
import { StorefrontLang } from "./storefront-content";

interface HighlightItem {
  icon: typeof Tags;
  title: { en: string; bn: string };
  subtitle: { en: string; bn: string };
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    icon: Tags,
    title: { en: "Wholesale Pricing", bn: "পাইকারি মূল্য" },
    subtitle: { en: "Competitive bulk rates", bn: "সাশ্রয়ী বাল্ক রেট" },
  },
  {
    icon: CheckCircle2,
    title: { en: "Quality Products", bn: "মানসম্মত পণ্য" },
    subtitle: { en: "Carefully selected fabrics", bn: "বাছাইকৃত সেরা কাপড়" },
  },
  {
    icon: Package,
    title: { en: "Bulk Orders", bn: "বাল্ক অর্ডার" },
    subtitle: { en: "Flexible order quantities", bn: "সুবিধাজনক অর্ডার পরিমাণ" },
  },
  {
    icon: Truck,
    title: { en: "Nationwide Delivery", bn: "সারাদেশে ডেলিভারি" },
    subtitle: { en: "Across Bangladesh", bn: "সমগ্র বাংলাদেশে" },
  },
];

export function StorefrontHighlights({ lang }: { lang: StorefrontLang }) {
  return (
    <section
      aria-label={lang === "bn" ? "আমাদের সুবিধাসমূহ" : "Wholesale highlights"}
      className="w-full border-t border-[#EFE5D6] bg-[#FDF9F2]"
    >
      <div className="mx-auto grid w-full max-w-[1460px] grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 sm:px-6 sm:py-8 lg:grid-cols-4 lg:gap-8 lg:px-10">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title.en}
              className="flex flex-col items-center text-center"
            >
              <Icon
                className="h-7 w-7 text-[#064725]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h3 className="mt-2.5 text-[15px] font-bold text-[#064725] sm:text-[16px]">
                {item.title[lang]}
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#64748B] sm:text-[13px]">
                {item.subtitle[lang]}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
