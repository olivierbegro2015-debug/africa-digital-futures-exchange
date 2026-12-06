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
