import { describe, expect, it } from "vitest";
import { statusMailEvent, caseMailKey } from "@/lib/case-email";
describe("Case notification rules", () => {
  it("notifies a filing", () => expect(statusMailEvent("SUBMITTED")).toBe("case-filed"));
  it("notifies a request for additional information", () => expect(statusMailEvent("DATA_REQUIRED")).toBe("information-requested"));
  it("notifies an official issue", () => expect(statusMailEvent("OFFICIALLY_APPROVED")).toBe("official-issued"));
  it("notifies delivery to the client", () => expect(statusMailEvent("DELIVERED")).toBe("delivered"));
  it("does not call review an official issue", () => expect(statusMailEvent("IN_REVIEW")).toBeNull());
  it("deduplicates one event for one recipient", () => {
    expect(caseMailKey("document-deposited", "doc1", "user1")).toBe("case-document-deposited-doc1-user1");
    expect(caseMailKey("document-deposited", "doc2", "user1")).not.toBe(caseMailKey("document-deposited", "doc1", "user1"));
    expect(caseMailKey("document-deposited", "doc1", "user2")).not.toBe(caseMailKey("document-deposited", "doc1", "user1"));
  });
});