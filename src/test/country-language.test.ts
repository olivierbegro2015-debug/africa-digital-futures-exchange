import { beforeEach, describe, expect, it } from "vitest";
import { resolveLang, selectCountryLanguage, setUiLang } from "@/lib/ui-lang";
import { findCountry } from "@/lib/countries";

describe("Country selection language", () => {
  beforeEach(() => window.localStorage.clear());

  it.each([
    ["ci", "fr"], ["gh", "en"], ["ao", "pt"], ["ma", "ar"],
  ])("selecting %s overrides a previously selected language with %s", (country, expected) => {
    setUiLang("fr");
    selectCountryLanguage(country);
    expect(window.localStorage.getItem("edfe.lang")).toBe(expected);
  });

  it("still allows a manual language choice after country selection", () => {
    selectCountryLanguage("ao");
    setUiLang("en");
    expect(window.localStorage.getItem("edfe.lang")).toBe("en");
    expect(resolveLang("en", "/pays/ao")).toBe("en");
  });
  it.each(["cm", "gq", "rw", "dj", "km", "sc", "mu"])("requires a choice for %s without changing the current language", (code) => {
    setUiLang("pt");
    expect(selectCountryLanguage(code)).toBe(false);
    expect(window.localStorage.getItem("edfe.lang")).toBe("pt");
  });
  it.each([
    ["cm", "en"], ["gq", "pt"], ["rw", "fr"], ["dj", "ar"], ["km", "ar"], ["sc", "fr"],
  ] as const)("applies the selected language for %s", (code, language) => {
    expect(selectCountryLanguage(code, language)).toBe(true);
    expect(window.localStorage.getItem("edfe.lang")).toBe(language);
    expect(resolveLang(language, `/pays/${code}`)).toBe(language);
  });
  it("rejects a language outside the country's choices", () => {
    setUiLang("fr");
    expect(selectCountryLanguage("cm", "pt")).toBe(false);
    expect(window.localStorage.getItem("edfe.lang")).toBe("fr");
  });
  it("uses French rather than an unrelated English fallback for Madagascar", () => {
    expect(findCountry("mg")?.ui).toBe("fr");
    expect(selectCountryLanguage("mg")).toBe(true);
    expect(window.localStorage.getItem("edfe.lang")).toBe("fr");
  });
  it.each(["ma", "dz", "tn", "mr"])("does not label French as an official choice for %s", (code) => {
    expect(findCountry(code)?.uiLanguages).toEqual(["ar"]);
  });
});