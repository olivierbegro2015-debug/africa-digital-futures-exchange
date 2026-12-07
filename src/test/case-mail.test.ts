import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ send: vi.fn(), from: vi.fn(), rpc: vi.fn(), getUser: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from, rpc: mocks.rpc, auth: { admin: { getUserById: mocks.getUser } } } }));
vi.mock("@/lib/email-templates/send-email", () => ({ sendTemplateEmail: mocks.send }));
import { sendCaseMail } from "@/lib/case-mail.server";
function query(result: unknown) {
  const chain: Record<string, unknown> = {};
  for (const key of ["select", "eq", "order"]) chain[key] = vi.fn(() => chain);
  chain['single'] = vi.fn(async () => result);
  chain['limit'] = vi.fn(() => ({ ...chain, then: (resolve: (v: unknown) => void) => resolve(result) }));
  chain['maybeSingle'] = vi.fn(async () => result);
  return chain;
}
describe("Case email recipient protection", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.rpc.mockResolvedValue({ data: true });
    mocks.getUser.mockImplementation(async (id: string) => ({ data: { user: { email: `${id}@example.com` } } }));
    mocks.send.mockResolvedValue({ sent: true });
    mocks.from.mockImplementation((table: string) => query({ data: table === "cases" ? { id: "case1", user_id: "client", assigned_to: "advisor", country_code: "ci", company_name: "Test" } : [{ user_id: "admin" }] }));
  });
  it.each(["document-deposited", "case-filed", "information-requested"] as const)("sends %s to the client and assigned advisor only", async (event) => {
    expect(await sendCaseMail("case1", event, "event1")).toEqual({ failed: 0 });
    expect(mocks.send.mock.calls.map((call) => call[1])).toEqual(["client@example.com", "advisor@example.com"]);
    expect(mocks.send.mock.calls[0]?.[2].idempotencyKey).toBe(`case-${event}-event1-client`);
  });
  it("falls back to admins when no advisor is assigned", async () => {
    mocks.rpc.mockResolvedValue({ data: false });
    await sendCaseMail("case1", "case-filed", "event1");
    expect(mocks.send.mock.calls.map((call) => call[1])).toEqual(["client@example.com", "admin@example.com"]);
  });
  it.each(["official-issued", "delivered"] as const)("does not announce %s without official proof", async (event) => {
    mocks.from.mockImplementation((table: string) => query({ data: table === "cases" ? { id: "case1", user_id: "client", assigned_to: "advisor", country_code: "ci" } : null }));
    await expect(sendCaseMail("case1", event, "event1")).rejects.toThrow("Official proof required");
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("does not retry a suppressed recipient", async () => {
    mocks.send.mockResolvedValue({ sent: false, reason: "recipient_suppressed" });
    expect(await sendCaseMail("case1", "case-filed", "event1")).toEqual({ failed: 0 });
    expect(mocks.send).toHaveBeenCalledTimes(2);
  });
});