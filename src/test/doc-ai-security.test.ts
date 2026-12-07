import { afterEach, expect, it, vi } from "vitest";

const { read, privilegedImport } = vi.hoisted(() => ({ read: vi.fn(), privilegedImport: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const chain = { middleware: () => chain, inputValidator: () => chain,
    handler: (handler: (arg: unknown) => unknown) => handler };
  return chain;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => {
  privilegedImport(); return { supabaseAdmin: {} };
});
import { analyzeDocument } from "@/lib/doc-ai.functions";
afterEach(() => { read.mockReset(); privilegedImport.mockClear(); });

it("denies a staff reader before importing the privileged writer for another owner", async () => {
  const eq = vi.fn();
  const builder = { select: () => builder, eq, maybeSingle: read };
  eq.mockReturnValue(builder);
  read.mockResolvedValue({ data: { id: "document", user_id: "other-owner", name: "proof.png", storage_path: "private" }, error: null });
  // The mocked builder exposes the handler solely for boundary regression testing.
  const handler = analyzeDocument as unknown as (args: unknown) => Promise<unknown>;
  await expect(handler({ data: { docId: "document" }, context: {
    userId: "staff-reader", supabase: { from: () => builder },
  } })).rejects.toThrow("Not found");
  expect(eq).toHaveBeenCalledWith("user_id", "staff-reader");
  expect(privilegedImport).not.toHaveBeenCalled();
});