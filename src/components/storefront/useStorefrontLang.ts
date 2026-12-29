"use client";

import { useEffect, useSyncExternalStore } from "react";
import { StorefrontLang } from "./storefront-content";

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

export function useStorefrontLang() {
  const lang = useSyncExternalStore(subscribeLang, getClientLang, getServerLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function toggleLang() {
    const next: StorefrontLang = lang === "en" ? "bn" : "en";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
    } catch {
      // Ignore storage access errors
    }
  }

  return { lang, toggleLang };
}
