import { beforeEach, describe, expect, it } from "vitest";
import { resolveLang, selectCountryLanguage, setUiLang } from "@/lib/ui-lang";

describe("Country selection language", () => {
  beforeEach(() => window.localStorage.clear());

  it.each([
    ["ci", "fr"], ["gh", "en"], ["ao", "pt"], ["gq", "es"], ["ma", "ar"],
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
});