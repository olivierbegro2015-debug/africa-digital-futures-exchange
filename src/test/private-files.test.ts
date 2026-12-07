import { afterEach, describe, expect, it, vi } from "vitest";

const { download } = vi.hoisted(() => ({ download: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { storage: { from: () => ({ download }) } } }));
import { openPrivateFile } from "@/lib/private-files";

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); download.mockReset(); });
describe("private files", () => {
  it("checks current permissions again for each opening and refuses after withdrawal", async () => {
    vi.useFakeTimers();
    const replace = vi.fn(), close = vi.fn();
    vi.spyOn(window, "open").mockReturnValue({ opener: null, location: { replace }, close } as unknown as Window);
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:local-file") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    download.mockResolvedValueOnce({ data: new Blob(["file"], { type: "application/pdf" }), error: null });
    await openPrivateFile("owner/case/file.pdf");
    expect(download).toHaveBeenCalledWith("owner/case/file.pdf", { cacheNonce: expect.any(String) }, { cache: "no-store" });
    expect(replace).toHaveBeenCalledWith("blob:local-file");
    download.mockResolvedValueOnce({ data: null, error: new Error("access removed") });
    await expect(openPrivateFile("owner/case/file.pdf")).rejects.toThrow("Document unavailable");
    expect(download).toHaveBeenCalledTimes(2);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:local-file");
  });
  it("does not execute an uploaded HTML document", async () => {
    const replace = vi.fn(), close = vi.fn();
    vi.spyOn(window, "open").mockReturnValue({ opener: null, location: { replace }, close } as unknown as Window);
    download.mockResolvedValue({ data: new Blob(["<script>"], { type: "text/html" }), error: null });
    await expect(openPrivateFile("file.html")).rejects.toThrow("Unsupported document format");
    expect(replace).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });
});