import { useLocation } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";
import { findCountry, type UiLang } from "./countries";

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
  setUiLang(selected);
  return true;
}
const subscribe = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };

export function resolveLang(chosen: UiLang | null, pathname: string): UiLang {
  if (chosen) return chosen;
  const code = /^\/pays\/([a-z]{2})(?:\/|$)/.exec(pathname)?.[1];
  return (code && findCountry(code)?.ui) || "fr";
}
export function useUiLang(): UiLang {
  const chosen = useSyncExternalStore(subscribe, read, () => null);
  const pathname = useLocation({ select: (l) => l.pathname });
  return resolveLang(chosen, pathname);
}
