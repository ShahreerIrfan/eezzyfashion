"use client";

import { useEffect, useSyncExternalStore } from "react";
import { StorefrontHeader } from "./StorefrontHeader";
import { StorefrontHero } from "./StorefrontHero";
import { StorefrontHighlights } from "./StorefrontHighlights";
import { WholesaleSareeSection } from "./WholesaleSareeSection";
import { StorefrontFooter } from "./StorefrontFooter";
import {
  STOREFRONT_COPY,
  StorefrontCurrentUser,
  StorefrontLang,
} from "./storefront-content";
import { SareeFilterOptions, StorefrontSareeProduct } from "@/lib/storefront";

const LANG_STORAGE_KEY = "eezzyfashion_storefront_lang";
const LANG_CHANGE_EVENT = "eezzyfashion-lang-change";

function subscribeLang(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_CHANGE_EVENT, callback);
  };
}

function getClientLang(): StorefrontLang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function getServerLang(): StorefrontLang {
  return "en";
}

interface StorefrontLandingProps {
  initialSarees: StorefrontSareeProduct[];
  initialHasMore: boolean;
  initialFilters: SareeFilterOptions;
  initialLoadError?: boolean;
  currentUser?: StorefrontCurrentUser | null;
}

export function StorefrontLanding({
  initialSarees,
  initialHasMore,
  initialFilters,
  initialLoadError = false,
  currentUser = null,
}: StorefrontLandingProps) {
  const lang = useSyncExternalStore(subscribeLang, getClientLang, getServerLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function handleToggleLang() {
    const next: StorefrontLang = lang === "en" ? "bn" : "en";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
    } catch {
      // Ignore storage access errors
    }
  }

  const copy = STOREFRONT_COPY[lang];

  return (
    <div
      className={`min-h-screen bg-[#fff5e7] text-[#101624] ${
        lang === "bn" ? "font-bengali" : "font-sans"
      }`}
    >
      <StorefrontHeader
        lang={lang}
        onToggleLang={handleToggleLang}
        copy={copy}
        currentUser={currentUser}
      />
      <main>
        <StorefrontHero lang={lang} copy={copy} />
        <StorefrontHighlights lang={lang} />
        <WholesaleSareeSection
          lang={lang}
          initialProducts={initialSarees}
          initialHasMore={initialHasMore}
          initialFilters={initialFilters}
          initialLoadError={initialLoadError}
        />
      </main>
      <StorefrontFooter lang={lang} />
    </div>
  );
}
