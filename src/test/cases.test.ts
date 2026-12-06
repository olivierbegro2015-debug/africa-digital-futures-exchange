import { describe, expect, it } from "vitest";
import { nextStatuses, noteRequired } from "@/lib/cases";

describe("staff case transitions", () => {
  it("official approval only from authority review", () => {
    for (const [from, tos] of Object.entries({ IN_REVIEW: 0, SUBMITTED: 0, UNDER_AUTHORITY_REVIEW: 1 }))
      expect(nextStatuses(from).includes("OFFICIALLY_APPROVED")).toBe(Boolean(tos));
  });
  it("official approval requires an official reference", () => {
    expect(noteRequired("OFFICIALLY_APPROVED")).toBe(true);
    expect(noteRequired("IN_REVIEW")).toBe(false);
  });
  it("delivered is final", () => expect(nextStatuses("DELIVERED")).toEqual([]));
});

import { countryStatusLabel } from "@/lib/cases";
import { findCountry } from "@/lib/countries";
describe("country step wording", () => {
  it("names the local authority and identifier", () => {
    const bj = findCountry("bj")!;
    expect(countryStatusLabel("SUBMITTED", bj)).toContain(bj.authority);
    expect(countryStatusLabel("OFFICIALLY_APPROVED", bj)).toContain("IFU");
  });
});

import { isLate } from "@/lib/cases";
describe("late cases", () => {
  const now = new Date("2026-12-10T00:00:00Z").getTime();
  it("flags team-side cases idle more than 5 days", () => expect(isLate("IN_REVIEW", "2026-12-04T00:00:00Z", now)).toBe(true));
  it("not late within 5 days", () => expect(isLate("IN_REVIEW", "2026-12-06T00:00:00Z", now)).toBe(false));
  it("never late while waiting on the client", () => expect(isLate("DOCUMENTS_PENDING", "2026-11-01T00:00:00Z", now)).toBe(false));
});
