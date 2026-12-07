import { describe, expect, it, vi, afterEach } from "vitest";
import { PDFDocument, PDFPage } from "pdf-lib";
import { formsFor, entityType, fieldsOf } from "@/lib/official-forms";
import { fillOfficialForm } from "@/lib/form-fill";

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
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

describe("verified Mauritius TAN form", () => {
  it("offers the personal TAN form to individual entrepreneurs, never companies", () => {
    const forms = formsFor("mu")?.forms;
    expect(forms?.filter((f) => f.for === entityType("EI")).map((f) => f.id)).toEqual(["mra-tan-individual"]);
    expect(forms?.filter((f) => f.for === entityType("SARL"))).toEqual([]);
  });
  it("retains the official MRA source and only the six verified personal fields", () => {
    const form = formsFor("mu")?.forms[0];
    if (!form) throw new Error("missing Mauritius form");
    expect(form.source).toBe("https://www.mra.mu/download/MRANewTAN_240908.pdf");
    expect(form.verification?.checkedOn).toBe("2026-12-07");
    expect(fieldsOf(form)).toEqual(["nom", "prenoms", "pieceIdentite", "adresseResidence", "adresseEntreprise", "telephone"]);
  });
  it("writes the six values at their checked placements on the original page", async () => {
    const form = formsFor("mu")?.forms[0];
    if (!form?.fill) throw new Error("missing Mauritius form");
    const blank = await PDFDocument.create(); blank.addPage([595.3, 841.9]);
    const bytes = await blank.save();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes }));
    const draw = vi.spyOn(PDFPage.prototype, "drawText");
    await fillOfficialForm(form, { nom: "RAMSAMY", prenoms: "ANIL", pieceIdentite: "R0101901234567", adresseResidence: "12 Palm Road", adresseEntreprise: "20 Market Street", telephone: "51234567" });
    expect(draw.mock.calls.map(([text, options]) => [text, options?.x, options?.y])).toEqual([
      ["RAMSAMY", 225, 629], ["ANIL", 225, 606], ["R0101901234567", 225, 583],
      ["12 Palm Road", 225, 560], ["20 Market Street", 225, 526], ["51234567", 486, 507],
    ]);
  });
});