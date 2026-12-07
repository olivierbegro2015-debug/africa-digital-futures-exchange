import { describe, expect, it } from "vitest";
import { authorityStats } from "@/lib/authority";
const r = (status: string, extra: Partial<{ authority_decided_at: string; authority_note: string }> = {}) => ({ status, created_at: "2026-01-01T00:00:00Z", authority_decided_at: null, authority_note: null, ...extra });
describe("authorityStats", () => {
  it("counts cases to process, issued and sent back", () => {
    const s = authorityStats([r("SUBMITTED"), r("UNDER_AUTHORITY_REVIEW"), r("OFFICIALLY_APPROVED", { authority_decided_at: "2026-01-03T00:00:00Z" }), r("DATA_REQUIRED", { authority_note: "RCCM illisible", authority_decided_at: "2026-01-02T00:00:00Z" }), r("DATA_REQUIRED")]);
    expect(s).toEqual({ toProcess: 2, issued: 1, infoRequested: 1, avgDays: 1.5 });
  });
});
import { progressStep } from "@/lib/cases";
describe("progressStep", () => {
  it("keeps an issued case at the filing step and a delivered one at the last step", () => {
    expect(progressStep("OFFICIALLY_APPROVED")).toBe(3);
    expect(progressStep("UNDER_AUTHORITY_REVIEW")).toBe(3);
    expect(progressStep("DELIVERED")).toBe(4);
    expect(progressStep("DATA_REQUIRED")).toBe(0);
  });
});
