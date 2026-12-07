import { PDFDocument, StandardFonts } from "pdf-lib";
import { locationMapLink, type LocationDraft } from "./location";

// A private preparatory document, not an authority template or cadastral plan.
export async function prepareLocationPdf(companyName: string, data: LocationDraft): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const clean = (text: string) => text.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ");
  const page = (title: string, lines: string[]) => {
    const p = pdf.addPage([595, 842]);
    p.drawText(title, { x: 45, y: 790, size: 16, font: bold });
    let y = 755;
    for (const line of lines) {
      const words = clean(line).split(/\s+/); let current = "";
      for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(next, 10) > 500 && current) { p.drawText(current, { x: 45, y, size: 10, font }); y -= 15; current = word; }
        else current = next;
      }
      if (current) { p.drawText(current, { x: 45, y, size: 10, font }); y -= 15; }
      y -= 9;
    }
  };
  page("E-DFE - Fiche preparatoire de localisation", [
    "Service prive LEGALIS AFRICA. Document declaratif, NON CADASTRAL et NON CERTIFIE.",
    `Entreprise : ${companyName}`, `Lieu d'activite : ${data.address}`, `Coordonnees declarees : ${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}`,
    `Origine du repere : ${data.source}`, `Reperes d'acces : ${data.landmarks || "A completer"}`, `Lot : ${data.lot || "Non renseigne"} / Ilot : ${data.block || "Non renseigne"} / Section : ${data.section || "Non renseignee"}`,
    `Centre des impots indique par le client : ${data.taxOffice || "A confirmer"}`, `Reference de demande : ${data.requestReference || "Non renseignee"}`,
    "Le client doit relire les informations. Les coordonnees et le repere cartographique ne constituent ni un titre foncier, ni une limite de parcelle, ni une validation par la DGI.",
    `Lien de consultation Google Maps : ${locationMapLink(data.latitude, data.longitude)}`,
  ]);
  page("Projet de courrier - a relire avant depot", [
    "A l'attention du Chef du service du Cadastre", `Centre des impots : ${data.taxOffice || "A completer"}`,
    "Objet : demande de document de localisation pour preparation d'un dossier fiscal",
    `Madame, Monsieur, pour l'entreprise ${companyName}, nous vous prions de nous indiquer le document de localisation requis et, selon son applicabilite, de proceder a l'etablissement d'un plan de section ou d'une fiche signaletique.`,
    `Adresse : ${data.address}`, `References declarees : lot ${data.lot || "a completer"}, ilot ${data.block || "a completer"}, section ${data.section || "a completer"}.`,
    `Reperes et acces : ${data.landmarks || "A completer"}`, `Coordonnees declarees : ${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}`,
    "Nous restons disponibles pour la localisation du local et fournirons les pieces demandees par votre service.",
    "Nom du demandeur, date, contact et signature : a completer apres relecture.",
    "Projet prive non officiel. Aucune transmission a l'administration n'a lieu lors du telechargement. Seul le service habilite peut etablir le document cadastral officiel.",
  ]);
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}