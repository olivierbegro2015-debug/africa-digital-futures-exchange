// Official blank forms per country. Fillable ones carry field coordinates (PDF points, page index)
// so the client data is written onto the authority's own form; nothing here is invented.
import pm from "@/assets/forms/ci-dfe-pm.pdf.asset.json";
import pp from "@/assets/forms/ci-dfe-pp.pdf.asset.json";

export type FieldKey =
  | "raisonSociale" | "sigle" | "formeJuridique" | "adressePostale" | "telephone" | "email" | "rccm" | "rccmDate" | "rccmPar"
  | "ville" | "commune" | "quartier" | "rue" | "lot" | "ilot" | "activite" | "dirigeant" | "dirigeantQualite"
  | "nomPrenoms" | "dateNaissance" | "lieuNaissance" | "nationalite" | "pieceIdentite";

export const fieldLabels: Record<FieldKey, string> = {
  raisonSociale: "Raison sociale / nom commercial", sigle: "Sigle", formeJuridique: "Forme juridique", adressePostale: "Adresse postale (BP)",
  telephone: "Téléphone", email: "E-mail", rccm: "N° registre du commerce (RCCM)", rccmDate: "RCCM délivré le", rccmPar: "RCCM délivré par",
  ville: "Ville", commune: "Commune", quartier: "Quartier", rue: "Rue", lot: "Lot n°", ilot: "Îlot", activite: "Activité principale",
  dirigeant: "Dirigeant (nom et prénoms)", dirigeantQualite: "Qualité du dirigeant", nomPrenoms: "Nom et prénoms de l’exploitant",
  dateNaissance: "Date de naissance", lieuNaissance: "Lieu de naissance", nationalite: "Nationalité", pieceIdentite: "N° de pièce d’identité",
};

type Spot = { page: number; x: number; y: number; w: number };
export type OfficialForm = { id: string; title: string; source: string; fill?: { url: string; fields: Partial<Record<FieldKey, Spot>> }; for?: "PM" | "PP" };

const DGI = "https://www.dgi.gouv.ci/assets/documents/imprimes/";

export const officialForms: Record<string, { portal: string; forms: OfficialForm[] }> = {
  ci: {
    portal: "https://www.dgi.gouv.ci/#/imprimes",
    forms: [
      { id: "dfe-pm", for: "PM", title: "Déclaration fiscale d’existence — personnes morales", source: DGI + "33_CONTENU_DFE_PERSONNES_MORALES.pdf", fill: { url: pm.url, fields: {
        raisonSociale: { page: 0, x: 108, y: 777, w: 270 }, sigle: { page: 0, x: 68, y: 765, w: 90 }, formeJuridique: { page: 0, x: 246, y: 765, w: 130 },
        adressePostale: { page: 0, x: 45, y: 728, w: 330 }, telephone: { page: 0, x: 104, y: 716, w: 260 }, email: { page: 0, x: 45, y: 679, w: 330 },
        rccm: { page: 0, x: 152, y: 667, w: 220 }, rccmDate: { page: 0, x: 88, y: 655, w: 110 }, rccmPar: { page: 0, x: 228, y: 655, w: 150 },
        ville: { page: 0, x: 66, y: 617, w: 110 }, commune: { page: 0, x: 242, y: 617, w: 135 }, quartier: { page: 0, x: 84, y: 604, w: 120 },
        rue: { page: 0, x: 252, y: 604, w: 125 }, lot: { page: 0, x: 74, y: 592, w: 110 }, ilot: { page: 0, x: 214, y: 592, w: 160 },
        activite: { page: 0, x: 120, y: 398, w: 255 }, dirigeant: { page: 1, x: 124, y: 616, w: 215 }, dirigeantQualite: { page: 1, x: 382, y: 616, w: 175 },
      } } },
      { id: "dfe-pp", for: "PP", title: "Déclaration fiscale d’existence — personnes physiques", source: DGI + "32_CONTENU_DFE_PERSONNES_PHYSIQUES.pdf", fill: { url: pp.url, fields: {
        nomPrenoms: { page: 0, x: 118, y: 782, w: 260 }, dateNaissance: { page: 0, x: 78, y: 770, w: 90 }, lieuNaissance: { page: 0, x: 176, y: 770, w: 90 },
        nationalite: { page: 0, x: 326, y: 770, w: 60 }, pieceIdentite: { page: 0, x: 126, y: 758, w: 110 }, ville: { page: 0, x: 94, y: 702, w: 70 },
        telephone: { page: 0, x: 132, y: 677, w: 250 }, email: { page: 0, x: 248, y: 665, w: 140 }, adressePostale: { page: 0, x: 132, y: 653, w: 250 },
        rccm: { page: 0, x: 88, y: 621, w: 100 }, rccmDate: { page: 0, x: 238, y: 621, w: 140 }, rccmPar: { page: 0, x: 96, y: 609, w: 280 },
        raisonSociale: { page: 0, x: 112, y: 562, w: 270 }, sigle: { page: 0, x: 60, y: 550, w: 100 }, formeJuridique: { page: 0, x: 238, y: 550, w: 140 },
        commune: { page: 0, x: 124, y: 489, w: 100 }, quartier: { page: 0, x: 272, y: 489, w: 110 }, rue: { page: 0, x: 94, y: 476, w: 120 },
        lot: { page: 0, x: 250, y: 476, w: 50 }, ilot: { page: 0, x: 328, y: 476, w: 55 },
      } } },
      { id: "dfm-pm", for: "PM", title: "Modification des conditions d’exploitation — personnes morales", source: DGI + "CONTENU-DFC%20PERSONNES%20MORALES.pdf" },
      { id: "dfm-pp", for: "PP", title: "Modification des conditions d’exploitation — personnes physiques", source: DGI + "31_CONTENU_DFC_PERSONNES_PHYSIQUES.pdf" },
      { id: "dfc-pm", for: "PM", title: "Cessation ou cession d’activité — personnes morales", source: DGI + "26_DFC_PERSONNES_MORALES.pdf" },
      { id: "dfc-pp", for: "PP", title: "Cessation ou cession d’activité — personnes physiques", source: DGI + "25_DFC_PERSONNES_PHYSIQUES.pdf" },
      { id: "etab", title: "Création d’un établissement secondaire", source: DGI + "DECLARATION_CREATION_ETABLISSEMENT_SECONDAIRE.pdf" },
      { id: "be", title: "Identification du bénéficiaire effectif", source: DGI + "FORMULAIRE_DIDENTIFICATION_DES_BENEFICIAIRES_EFFECTIFS.pdf" },
      { id: "patente", title: "Déclaration de la patente", source: DGI + "DECLARATION_DE_LA_PATENTE.pdf" },
      { id: "tee", title: "Déclaration de la taxe de l’entreprenant", source: DGI + "DECLARATION_DE_LA_TAXE_DETAT_DENTREPRENANT.pdf" },
      { id: "micro", title: "Déclaration d’impôt des microentreprises", source: DGI + "11_DECLARATION_DE_LIMPOT_DES_MICROENTREPRISES.pdf" },
    ],
  },
};

export function formsFor(code: string) { return officialForms[code]; }

/** Which DFE variant applies: individual entrepreneurs use the "personnes physiques" form. */
export function entityType(legalForm: string | null | undefined): "PM" | "PP" {
  return legalForm && /^(EI|ENTREPRENANT|PP)$/i.test(legalForm) ? "PP" : "PM";
}

/** Only the fields that the given form can place, in display order. */
export function fieldsOf(form: OfficialForm): FieldKey[] {
  return form.fill ? (Object.keys(form.fill.fields) as FieldKey[]) : [];
}
