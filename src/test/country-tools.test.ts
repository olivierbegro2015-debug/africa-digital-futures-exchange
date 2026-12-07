import { describe, expect, it } from "vitest";
import { findCountry } from "@/lib/countries";
import { missingDocuments, requiredDocuments } from "@/lib/requirements";
import { nextDeadlines } from "@/lib/tax-calendar";

const ci = findCountry("ci")!; const ke = findCountry("ke")!;
describe("required documents", () => {
  it("OHADA SARL needs RCCM and statutes", () => {
    const keys = requiredDocuments(ci, "SARL").map((d) => d.label);
    expect(keys).toContain("Extrait RCCM");
    expect(keys).toContain("Statuts signés");
  });
  it("non-OHADA country uses company register certificate", () => {
    expect(requiredDocuments(ke, "SA").some((d) => d.label.startsWith("Certificat d’immatriculation"))).toBe(true);
  });
  it("individual business has no statutes", () => {
    expect(requiredDocuments(ci, "EI").some((d) => d.key === "statutes")).toBe(false);
  });
  it("lists missing documents", () => {
    expect(missingDocuments(requiredDocuments(ci, "EI"), ["id_manager"]).map((d) => d.key)).toEqual(["address", "localization_plan", "register"]);
  });
});
describe("tax calendar", () => {
  it("UEMOA VAT due on the 15th", () => {
    const d = nextDeadlines(ci, new Date(Date.UTC(2026, 0, 16)), 1)[0]!;
    expect(d.date.toISOString().slice(0, 10)).toBe("2026-02-15");
  });
  it("OHADA annual filing on 30 April", () => {
    const d = nextDeadlines(ci, new Date(Date.UTC(2026, 3, 16)), 3);
    expect(d.some((x) => x.date.toISOString().slice(0, 10) === "2026-04-30")).toBe(true);
  });
});

import { changeDocuments } from "@/lib/lifecycle";
describe("fiscal changes", () => {
  it("every change asks for the current tax certificate", () => {
    expect(changeDocuments(ci, "ADDRESS")[0]?.key).toBe("tax_certificate");
  });
  it("cessation in OHADA country needs RCCM removal", () => {
    expect(changeDocuments(ci, "CEASE").some((d) => d.label === "Radiation RCCM")).toBe(true);
  });
});
