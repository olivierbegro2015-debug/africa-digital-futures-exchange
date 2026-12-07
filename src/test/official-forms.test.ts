import { describe, expect, it, vi, afterEach } from "vitest";
import { PDFDocument } from "pdf-lib";
import { formsFor, entityType } from "@/lib/official-forms";
import { fillOfficialForm } from "@/lib/form-fill";

afterEach(() => vi.unstubAllGlobals());
describe("verified Seychelles forms", () => {
  it("routes individual entrepreneurs to the individual SRC form", () => {
    const forms = formsFor("sc")?.forms.filter((f) => f.for === entityType("EI"));
    expect(forms?.map((f) => f.id)).toEqual(["src-rc23-individual"]);
  });
  it("routes companies to the company SRC form", () => {
    const forms = formsFor("sc")?.forms.filter((f) => f.for === entityType("SARL"));
    expect(forms?.map((f) => f.id)).toEqual(["src-rc23-company"]);
  });
  it("loads the official PDF and writes supplied data on its original pages", async () => {
    const form = formsFor("sc")?.forms.find((f) => f.id === "src-rc23-company");
    if (!form?.fill) throw new Error("missing company form");
    const blank = await PDFDocument.create();
    blank.addPage([612, 792]); blank.addPage([612, 792]);
    const bytes = await blank.save();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes });
    vi.stubGlobal("fetch", fetchMock);
    const result = await fillOfficialForm(form, { raisonSociale: "VICTORIA SERVICES", rue: "Market Street" });
    expect(fetchMock).toHaveBeenCalledWith(form.fill.url);
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) resolve(reader.result); else reject(new Error("invalid PDF"));
      }; reader.onerror = reject; reader.readAsArrayBuffer(result);
    });
    const filled = await PDFDocument.load(arrayBuffer);
    expect(filled.getPageCount()).toBe(2);
    expect(filled.getPage(0).node.Contents()).toBeDefined();
    expect(filled.getPage(1).node.Contents()).toBeDefined();
  });
});