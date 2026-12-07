// Writes client data onto an official blank PDF at the coordinates listed in official-forms.ts (browser only).
import type { FieldKey, OfficialForm } from "./official-forms";

export async function fillOfficialForm(form: OfficialForm, values: Partial<Record<FieldKey, string>>): Promise<Blob> {
  if (!form.fill) throw new Error("not fillable");
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
   const response = await fetch(form.fill.url);
   if (!response.ok) throw new Error("official form unavailable");
   const bytes = await response.arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  for (const [key, spot] of Object.entries(form.fill.fields)) {
    const raw = (values[key as FieldKey] ?? "").trim();
    if (!raw || !spot) continue;
    // Standard fonts only cover WinAnsi: drop characters they cannot draw.
    let text = raw.replace(/[’‘]/g, "'").replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
    if (spot.boxes) {
      const boxes = spot.boxes;
      const chars = [...raw.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "")].slice(0, boxes.length);
      chars.forEach((ch, i) => {
        const x = boxes[i];
        if (ch !== " " && x !== undefined) pages[spot.page]?.drawText(ch, { x: x - font.widthOfTextAtSize(ch, 8) / 2, y: spot.y, size: 8, font, color: rgb(0.05, 0.12, 0.35) });
      });
      continue;
    }
    let size = 8.5;
    while (size > 5.5 && font.widthOfTextAtSize(text, size) > spot.w) size -= 0.5;
    while (text.length > 1 && font.widthOfTextAtSize(text, size) > spot.w) text = text.slice(0, -1);
    pages[spot.page]?.drawText(text, { x: spot.x, y: spot.y + 1.5, size, font, color: rgb(0.05, 0.12, 0.35) });
  }
  const out = await doc.save();
  return new Blob([out as BlobPart], { type: "application/pdf" });
}
