import { describe, expect, it } from "vitest";
import { outcome } from "@/lib/diagnostic";

const base = { country: "CI", informal: false, constituted: true, rccm: true, foreign: false, origin: "direct" } as const;

describe("diagnostic orientation", () => {
  it("never proposes a new filing when an NCC already exists", () => {
    expect(outcome({ ...base, ncc: "yes" })).toBe("existing_ncc");
  });
  it("routes an unconstituted company to the creation formality first", () => {
    expect(outcome({ country: "CI", informal: false, constituted: false })).toBe("creation_first");
  });
  it("asks for expert verification when RCCM exists but tax status is unknown", () => {
    expect(outcome({ ...base, ncc: "unknown" })).toBe("expert_check");
  });
  it("applies a specialist check for foreign companies", () => {
    expect(outcome({ ...base, ncc: "no", foreign: true })).toBe("foreign_specialist");
  });
  it("reuses SANKOFA ONE data when the company comes from it", () => {
    expect(outcome({ ...base, ncc: "no", origin: "sankofa" })).toBe("sankofa_reuse");
  });
  it("every country gets the full diagnostic", () => {
    expect(outcome({ ...base, country: "KE", ncc: "no" })).toBe("initial_dfe");
  });
  it("prepares an initial DFE otherwise", () => {
    expect(outcome({ ...base, ncc: "no" })).toBe("initial_dfe");
  });
});
