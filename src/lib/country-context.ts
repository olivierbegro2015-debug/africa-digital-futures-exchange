import { useSyncExternalStore } from "react";
import { findCountry } from "./countries";
const key = "edfe.selectedCountry";
const listeners = new Set<() => void>();
export function setCountryContext(code: string): void {
  const country = findCountry(code); if (!country || typeof window === "undefined") return;
  try { window.localStorage.setItem(key, country.code); } catch { /* Storage can be disabled on shared devices. */ }
  listeners.forEach((listener) => listener());
}
function read(): string | null {
  if (typeof window === "undefined") return null;
  try { const code = window.localStorage.getItem(key); return code && findCountry(code) ? code : null; } catch { return null; }
}
function subscribe(listener: () => void) {
  listeners.add(listener); window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}
export function useCountryContext(): string | null { return useSyncExternalStore(subscribe, read, () => null); }