export type StorefrontLang = "en" | "bn";

export interface StorefrontCurrentUser {
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "EDITOR" | "CUSTOMER";
}

/**
 * Configurable storefront navigation and CTA route destinations.
 * Update these constants when dedicated catalog/quote/contact routes are added.
 */
export const STOREFRONT_ROUTES = {
  home: "/",
  saree: "/#saree",
  lungi: "/#lungi",
  bulkOrders: "/#bulk-orders",
  contact: "/#contact",
  exploreCollection: "/#collection",
  bulkQuote: "/#bulk-quote",
} as const;

/**
 * Configurable social media profile URLs for header and footer.
 */
export const STOREFRONT_SOCIAL_LINKS = {
  facebook: "https://www.facebook.com",
  instagram: "https://www.instagram.com",
} as const;

export interface StorefrontCopy {
  brandName: string;
  nav: {
    home: string;
    saree: string;
    lungi: string;
    bulkOrders: string;
  };
  contactUs: string;
  login: string;
  signUp: string;
  dashboard: string;
  menuOpenLabel: string;
  menuCloseLabel: string;
  languageToggleLabel: string;
  hero: {
    badge: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
    exploreCta: string;
    quoteCta: string;
    sareeAlt: string;
    lungiAlt: string;
  };
}

export const STOREFRONT_COPY: Record<StorefrontLang, StorefrontCopy> = {
  en: {
    brandName: "EezzyFashion",
    nav: {
      home: "Home",
      saree: "Saree",
      lungi: "Lungi",
      bulkOrders: "Bulk Orders",
    },
    contactUs: "Contact Us",
    login: "Login",
    signUp: "Sign Up",
    dashboard: "Dashboard",
    menuOpenLabel: "Open navigation menu",
    menuCloseLabel: "Close navigation menu",
    languageToggleLabel: "Switch language",
    hero: {
      badge: "ZAKAT & BULK COLLECTION",
      headingLine1: "Give with care.",
      headingLine2: "Buy in bulk.",
      description:
        "Quality sarees and lungis for Zakat, charity and bulk distribution — at wholesale prices.",
      exploreCta: "Explore Collection",
      quoteCta: "Get Bulk Quote",
      sareeAlt: "Stack of five folded traditional patterned sarees in black, blue, red, and purple",
      lungiAlt: "Bundle of five folded checkered and striped cotton lungis in blue and maroon",
    },
  },
  bn: {
    brandName: "EezzyFashion",
    nav: {
      home: "হোম",
      saree: "শাড়ি",
      lungi: "লুঙ্গি",
      bulkOrders: "বাল্ক অর্ডার",
    },
    contactUs: "যোগাযোগ করুন",
    login: "লগইন",
    signUp: "সাইন আপ",
    dashboard: "ড্যাশবোর্ড",
    menuOpenLabel: "নেভিগেশন মেনু খুলুন",
    menuCloseLabel: "নেভিগেশন মেনু বন্ধ করুন",
    languageToggleLabel: "ভাষা পরিবর্তন করুন",
    hero: {
      badge: "যাকাত ও পাইকারি সংগ্রহ",
      headingLine1: "যত্নের সঙ্গে দান করুন।",
      headingLine2: "পাইকারি দামে কিনুন।",
      description:
        "যাকাত, দান ও বড় পরিসরে বিতরণের জন্য মানসম্মত শাড়ি ও লুঙ্গি — পাইকারি দামে।",
      exploreCta: "সংগ্রহ দেখুন",
      quoteCta: "পাইকারি মূল্য জানুন",
      sareeAlt: "কালো, নীল, লাল ও বেগুনি রঙের ভাঁজ করা পাঁচটি ঐতিহ্যবাহী শাড়ির স্তূপ",
      lungiAlt: "নীল ও মেরুন চেক ও স্ট্রাইপ নকশার ভাঁজ করা পাঁচটি সুতি লুঙ্গির বান্ডেল",
    },
  },
};
