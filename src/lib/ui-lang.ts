import { useLocation } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";
import { findCountry, type UiLang } from "./countries";
import { setCountryContext } from "./country-context";

// A multilingual country requires an explicit choice; never silently pick its first language.
export const UI_LANGS: { code: UiLang; label: string }[] = [
  { code: "fr", label: "Français" }, { code: "en", label: "English" }, { code: "pt", label: "Português" },
  { code: "es", label: "Español" }, { code: "ar", label: "العربية" },
];
const KEY = "edfe.lang";
const listeners = new Set<() => void>();
const read = (): UiLang | null => {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(KEY);
  return UI_LANGS.some((l) => l.code === v) ? (v as UiLang) : null;
};
export function setUiLang(l: UiLang) { window.localStorage.setItem(KEY, l); listeners.forEach((f) => f()); }
export function selectCountryLanguage(code: string, language?: UiLang): boolean {
  const country = findCountry(code);
  if (!country) return false;
  const selected = language ?? (country.uiLanguages.length === 1 ? country.ui : null);
  if (!selected || !country.uiLanguages.includes(selected)) return false;
  setCountryContext(country.code);
  setUiLang(selected);
  window.localStorage.setItem(COUNTRY_KEY, country.code);
  return true;
}
const COUNTRY_KEY = "edfe.langCountry";
/** Language to apply when a visitor lands on a country page by any link; null keeps the current choice. */
export function countryLanguageOnArrival(code: string, current: UiLang | null, lastCountry: string | null): UiLang | null {
  const country = findCountry(code);
  if (!country || lastCountry === country.code) return null;
  if (country.uiLanguages.length > 1) return null;
  return current === country.ui ? null : country.ui;
}
/** Applies the country's official language when its page is opened from any link, not only the header selector. */
export function syncCountryLanguage(code: string) {
  if (typeof window === "undefined") return "synced";
  const country = findCountry(code);
  if (!country) return "synced";
  setCountryContext(country.code);
  const previousCountry = window.localStorage.getItem(COUNTRY_KEY);
  if (country.uiLanguages.length > 1 && previousCountry !== country.code) return "choice-required";
  const next = countryLanguageOnArrival(code, read(), previousCountry);
  window.localStorage.setItem(COUNTRY_KEY, country.code);
  if (next) setUiLang(next);
  return "synced";
}
const subscribe = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };

export function resolveLang(chosen: UiLang | null, pathname: string): UiLang {
  if (chosen) return chosen;
  const code = /^\/pays\/([a-z]{2})(?:\/|$)/.exec(pathname)?.[1];
  const country = code ? findCountry(code) : undefined;
  return country?.uiLanguages.length === 1 ? country.ui : "fr";
}
export function useUiLang(): UiLang {
  const chosen = useSyncExternalStore(subscribe, read, () => null);
  const pathname = useLocation({ select: (l) => l.pathname });
  return resolveLang(chosen, pathname);
}
