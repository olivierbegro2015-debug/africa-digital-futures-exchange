// Official blank forms per country. Fillable ones carry field coordinates (PDF points, page index)
// so the client data is written onto the authority's own form; nothing here is invented.
import pm from "@/assets/forms/ci-dfe-pm.pdf.asset.json";
import pp from "@/assets/forms/ci-dfe-pp.pdf.asset.json";
import cmPm from "@/assets/forms/cm-id04-pm.pdf.asset.json";
import scPm from "@/assets/forms/sc-company.pdf.asset.json";
import scPp from "@/assets/forms/sc-individual.pdf.asset.json";
import muTan from "@/assets/forms/mu-tan.pdf.asset.json";
import bwCompany from "@/assets/forms/bw-burs1.pdf.asset.json";
import bwIndividual from "@/assets/forms/bw-burs1a.pdf.asset.json";

export type FieldKey =
  | "raisonSociale" | "sigle" | "formeJuridique" | "adressePostale" | "telephone" | "email" | "rccm" | "rccmDate" | "rccmPar"
  | "ville" | "commune" | "quartier" | "rue" | "lot" | "ilot" | "activite" | "dirigeant" | "dirigeantQualite"
  | "nomPrenoms" | "dateNaissance" | "lieuNaissance" | "nationalite" | "pieceIdentite"
  | "nom" | "prenoms" | "ile" | "district" | "registreEntreprise" | "dateConstitution"
  | "adresseResidence" | "adresseEntreprise";

export const fieldLabels: Record<FieldKey, string> = {
  raisonSociale: "Raison sociale / nom commercial", sigle: "Sigle", formeJuridique: "Forme juridique", adressePostale: "Adresse postale (BP)",
  telephone: "Téléphone", email: "E-mail", rccm: "N° registre du commerce (RCCM)", rccmDate: "RCCM délivré le", rccmPar: "RCCM délivré par",
  ville: "Ville", commune: "Commune", quartier: "Quartier", rue: "Rue", lot: "Lot n°", ilot: "Îlot", activite: "Activité principale",
  dirigeant: "Dirigeant (nom et prénoms)", dirigeantQualite: "Qualité du dirigeant", nomPrenoms: "Nom et prénoms de l’exploitant",
  dateNaissance: "Date de naissance", lieuNaissance: "Lieu de naissance", nationalite: "Nationalité", pieceIdentite: "N° de pièce d’identité",
  nom: "Nom de famille", prenoms: "Prénoms", ile: "Île", district: "District", registreEntreprise: "N° d’enregistrement de l’entreprise", dateConstitution: "Date de constitution (JJ/MM/AAAA)",
  adresseResidence: "Adresse de résidence", adresseEntreprise: "Adresse de l’activité",
};

// boxes: centre x of each letter box, for forms filled "one capital letter per box".
type Spot = { page: number; x: number; y: number; w: number; boxes?: number[] };
export type OfficialForm = { id: string; title: string; source: string; note?: string; verification?: { checkedOn: string; revision: string }; fill?: { url: string; fields: Partial<Record<FieldKey, Spot>> }; for?: "PM" | "PP" };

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

officialForms["cm"] = {
  portal: "https://www.impots.cm/fr/immatriculation",
  forms: [
    { id: "id04-pm", for: "PM", title: "Demande d’immatriculation des personnes morales (ID 04)", source: "https://www.impots.cm/sites/default/files/documents/FICHE%5FDDE%5FIMMA%5FPERS%5FMORALES.pdf", fill: { url: cmPm.url, fields: {
        raisonSociale: { page: 0, x: 225.1, y: 622, w: 0, boxes: [225.1, 240.1, 253.9, 267.5, 281.5, 295.2, 308.6, 322.4, 336.5, 350.6, 364.9, 378.5, 392.0, 406.1, 420.8, 434.8, 448.4, 462.6, 476.8, 490.9, 504.6, 518.2, 532.2, 546.8] },
        sigle: { page: 0, x: 173.0, y: 603, w: 0, boxes: [173.0, 187.0, 200.8, 215.0, 228.5, 241.5, 254.6, 268.6, 283.0, 296.2, 309.4, 323.2, 337.8, 352.4, 366.2, 379.5, 393.5, 408.0, 422.5, 436.9, 450.5, 464.5, 478.8, 511.8, 523.6, 535.9, 548.6] },
        rccm: { page: 0, x: 358.4, y: 488, w: 0, boxes: [358.4, 372.1, 386.4, 400.1, 413.8, 427.9, 441.9, 455.4, 469.1, 483.4, 498.2, 513.2] },
        rccmPar: { page: 0, x: 210.5, y: 437, w: 0, boxes: [210.5, 225.0, 239.4, 254.0, 267.6, 281.2, 295.2, 309.0, 322.5, 336.0, 349.8, 364.1, 378.5, 392.6, 406.8, 420.4, 434.5, 448.5, 462.4, 476.6, 490.9, 505.0, 518.8, 532.6, 546.8] },
        adressePostale: { page: 0, x: 108.1, y: 308, w: 0, boxes: [108.1, 121.9, 136.0, 150.1, 164.4] },
        quartier: { page: 0, x: 301.1, y: 308, w: 0, boxes: [301.1, 314.9, 329.0, 343.1, 357.4, 371.1] },
        telephone: { page: 0, x: 75.6, y: 290, w: 0, boxes: [75.6, 89.2, 103.4, 117.6, 131.8, 145.4, 159.0, 173.0, 187.4] },
        email: { page: 0, x: 248.2, y: 267, w: 0, boxes: [248.2, 262.0, 275.4, 289.1, 303.4, 317.5, 331.6, 345.4, 359.0, 373.0, 387.5, 401.6, 415.4, 429.5, 443.6, 457.9, 471.5, 485.1, 499.2, 512.9, 526.0, 539.0] },
        ville: { page: 0, x: 105.6, y: 183, w: 0, boxes: [105.6, 119.2, 133.4, 147.6, 161.8, 175.4, 189.0, 203.0, 217.4, 230.6, 242.9, 257.0] },
        commune: { page: 0, x: 382.1, y: 183, w: 0, boxes: [382.1, 395.8, 409.9, 424.1, 438.4, 452.1, 465.8, 479.8, 494.0, 507.1, 519.4, 533.5] },
        rue: { page: 0, x: 150.6, y: 148, w: 0, boxes: [150.6, 164.2, 178.4, 192.6, 206.8, 220.4, 234.1, 248.1, 262.4, 275.6, 287.9, 302.0, 317.0, 331.2] },
        activite: { page: 0, x: 192, y: 385, w: 365 }, dirigeant: { page: 0, x: 222, y: 26, w: 180 },
    } } },
    { id: "atom", title: "Immatriculation en ligne (portail DGI)", source: "https://www.impots.cm/fr/document/immatriculation-en-ligne" },
  ],
};

// Countries whose authority registers online or publishes only guidance (no blank form to fill): link the official source.
officialForms["sn"] = { portal: "https://www.dgid.sn/fiches/declaration-existence", forms: [
  { id: "de-fiche", title: "Déclaration d’existence — fiche officielle DGID (lettre au centre des services fiscaux)", source: "https://www.dgid.sn/storage/fiches/declaration-existence.pdf" },
] };
officialForms["bj"] = { portal: "https://ifu.impots.bj/", forms: [
  { id: "ifu-online", title: "Demande d’IFU en ligne (DGI Bénin)", source: "https://ifu.impots.bj/demande-ifu" },
] };
officialForms["tg"] = { portal: "https://nif.otr.tg/create", forms: [
  { id: "nif-online", title: "Immatriculation NIF en ligne (OTR)", source: "https://nif.otr.tg/create" },
] };
officialForms["ml"] = { portal: "https://www.dgi.gouv.ml/obtenir-un-nif/", forms: [
  { id: "nif-guide", title: "Obtenir un NIF — démarche officielle DGI Mali", source: "https://www.dgi.gouv.ml/obtenir-un-nif/" },
] };
officialForms["bf"] = { portal: "https://dgi.bf/imprimes/", forms: [
  { id: "imprimes", title: "Imprimés officiels DGI Burkina Faso", source: "https://dgi.bf/imprimes/" },
] };
officialForms["ne"] = { portal: "https://impots.gouv.ne/index.php/imprimes-et-declarations", forms: [
  { id: "imprimes", title: "Imprimés et déclarations DGI Niger", source: "https://impots.gouv.ne/index.php/imprimes-et-declarations" },
] };
officialForms["ma"] = { portal: "https://www.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Formulaires-fiscaux", forms: [
  { id: "formulaires", title: "Formulaires fiscaux DGI Maroc", source: "https://www.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Formulaires-fiscaux" },
] };

export function formsFor(code: string) { return officialForms[code]; }

// SRC download catalogue checked on 2026-12-07. Coordinates verified on its linked PDFs.
// Leave signature, official TIN, tax elections and conditional annexes untouched.
officialForms["sc"] = {
  portal: "https://src.gov.sc/download/",
  forms: [
    { id: "src-rc23-company", for: "PM", title: "Immatriculation fiscale des sociétés — SRC-RC23", source: "https://src.gov.sc/wp-content/uploads/2023/06/Company-Registration-Form-General.pdf",
      note: "Le formulaire doit être complété en anglais. Le pré-remplissage couvre les informations de base : complétez les autres rubriques obligatoires, les annexes applicables et la signature avant dépôt. Un seul TIN par entité : n’en demandez pas un nouveau si vous en possédez déjà un.",
      verification: { checkedOn: "2026-12-07", revision: "14/03/2023" },
      fill: { url: scPm.url, fields: {
        raisonSociale: { page: 0, x: 142, y: 461, w: 242 },
        registreEntreprise: { page: 0, x: 208, y: 436, w: 102 }, dateConstitution: { page: 0, x: 146, y: 407, w: 143 },
        email: { page: 0, x: 124, y: 385, w: 165 }, telephone: { page: 0, x: 452, y: 386, w: 128 },
        activite: { page: 0, x: 423, y: 341, w: 158 },
        rue: { page: 1, x: 109, y: 729, w: 200 }, quartier: { page: 1, x: 109, y: 705, w: 200 },
        district: { page: 1, x: 389, y: 705, w: 191 }, ile: { page: 1, x: 109, y: 681, w: 152 },
        ville: { page: 1, x: 109, y: 578, w: 152 }, adressePostale: { page: 1, x: 109, y: 553, w: 152 },
      } } },
    { id: "src-rc23-individual", for: "PP", title: "Immatriculation fiscale des entrepreneurs individuels — SRC-RC23", source: "https://src.gov.sc/wp-content/uploads/2023/06/Individual-Registration-Form-General.pdf",
      note: "Le formulaire doit être complété en anglais. Le pré-remplissage couvre les informations de base : complétez les autres rubriques obligatoires, les annexes applicables et la signature avant dépôt. Un seul TIN par personne : n’en demandez pas un nouveau si vous en possédez déjà un.",
      verification: { checkedOn: "2026-12-07", revision: "31/05/2023" },
      fill: { url: scPp.url, fields: {
        nom: { page: 0, x: 86, y: 442, w: 180 }, prenoms: { page: 0, x: 329, y: 442, w: 251 },
        dateNaissance: { page: 0, x: 123, y: 392, w: 75 }, nationalite: { page: 0, x: 102, y: 330, w: 107 },
        pieceIdentite: { page: 0, x: 299, y: 309, w: 79 }, email: { page: 0, x: 123, y: 370, w: 165 },
        telephone: { page: 0, x: 452, y: 371, w: 128 }, rue: { page: 0, x: 109, y: 248, w: 199 },
        quartier: { page: 0, x: 109, y: 223, w: 199 }, district: { page: 0, x: 389, y: 223, w: 191 },
        ile: { page: 0, x: 109, y: 200, w: 152 }, ville: { page: 0, x: 109, y: 98, w: 152 },
        adressePostale: { page: 0, x: 109, y: 74, w: 152 },
        raisonSociale: { page: 1, x: 142, y: 740, w: 204 }, registreEntreprise: { page: 1, x: 261, y: 718, w: 79 },
        activite: { page: 1, x: 326, y: 674, w: 87 },
      } } },
  ],
};

// The MRA catalogue links this undated PDF for individuals only, not company registration.
// Source and all six placements checked against the original one-page PDF.
officialForms["mu"] = {
  portal: "https://www.mra.mu/index.php/downloadable-forms",
  forms: [
    { id: "mra-tan-individual", for: "PP", title: "Demande de Tax Account Number / changement de données personnelles — MRA",
      source: "https://www.mra.mu/download/MRANewTAN_240908.pdf",
      verification: { checkedOn: "2026-12-07", revision: "PDF sans date de révision imprimée — MRANewTAN_240908.pdf" },
      note: "Formulaire réservé aux personnes physiques, à compléter en anglais. Le pré-remplissage couvre le nom, les prénoms, le numéro de carte nationale d’identité, les deux adresses et le téléphone mobile. Complétez les autres rubriques applicables, joignez les justificatifs demandés et signez avant dépôt. Si vous avez déjà un TAN, utilisez la démarche de mise à jour, sans demander un second numéro. Ce document ne remplace pas l’immatriculation fiscale d’une société.",
      fill: { url: muTan.url, fields: {
        nom: { page: 0, x: 225, y: 627.5, w: 330 }, prenoms: { page: 0, x: 225, y: 604.5, w: 330 },
        pieceIdentite: { page: 0, x: 225, y: 581.5, w: 330 },
        adresseResidence: { page: 0, x: 225, y: 558.5, w: 207 }, adresseEntreprise: { page: 0, x: 225, y: 524.5, w: 207 },
        telephone: { page: 0, x: 486, y: 505.5, w: 75 },
      } },
    },
  ],
};

// BURS catalogue currently publishes these revised-2018 originals; only checked basic fields are filled.
officialForms["bw"] = {
  portal: "https://www.burs.org.bw/index.php/forms/category/15-tax-forms",
  forms: [
    { id: "burs1-company", for: "PM", title: "Immatriculation fiscale des sociétés — BURS 1",
      source: "https://www.burs.org.bw/index.php/treaties-and-legislation/category/15-tax-forms?download=726%3Aburs1",
      verification: { checkedOn: "2026-12-07", revision: "BURS 1 — REVISED 2018" },
      note: "Formulaire à compléter en anglais, en majuscules. Seuls le nom enregistré, le numéro d’entreprise, le téléphone mobile, l’e-mail et l’activité sont pré-remplis. Complétez les autres rubriques, les choix fiscaux, les annexes et la signature avant dépôt. Indiquez NOT APPLICABLE lorsque demandé pour une rubrique non applicable. Si un TIN existe déjà, faites vérifier la démarche de mise à jour sans demander un second numéro.",
      fill: { url: bwCompany.url, fields: {
        raisonSociale: { page: 0, x: 117.38, y: 482, w: 0, boxes: [117.38, 131.88, 146.38, 161.38, 176.38, 191.38, 206.38, 221.38, 236.38, 251.38, 266.38, 281.38, 296.38, 311.38, 326.38, 341.38, 356.38, 371.38, 386.38, 401.38, 416.38, 431.38, 446.38, 461.38, 476.38, 491.38, 506.38, 521.38, 536.38, 551.38, 566.38] },
        registreEntreprise: { page: 0, x: 221.38, y: 444, w: 0, boxes: [221.38, 236.38, 251.38, 266.38, 281.38, 296.38, 311.38, 326.38, 341.38, 356.38, 371.38, 386.38, 401.38] },
        telephone: { page: 1, x: 463.38, y: 484, w: 0, boxes: [463.38, 478.38, 493.38, 508.38, 523.38, 538.38, 553.38, 568.38] },
        email: { page: 1, x: 119.38, y: 444, w: 0, boxes: [119.38, 133.88, 148.38, 163.38, 178.38, 193.38, 208.38, 223.38, 238.38, 253.38, 268.38, 283.38, 298.38, 313.38, 328.38, 343.38, 358.38, 373.38, 388.38, 403.38, 418.38, 433.38, 448.38, 463.38, 478.38, 493.38, 508.38, 523.38, 538.38, 553.38, 568.38] },
        activite: { page: 1, x: 25, y: 363, w: 540 },
      } },
    },
    { id: "burs1a-individual", for: "PP", title: "Immatriculation fiscale des personnes physiques — BURS 1A",
      source: "https://www.burs.org.bw/index.php/treaties-and-legislation/category/15-tax-forms?download=727%3Aindividual-burs1",
      verification: { checkedOn: "2026-12-07", revision: "BURS 1A — REVISED 2018" },
      note: "Formulaire à compléter en anglais, en majuscules. Seuls le nom, les prénoms, la nationalité, le téléphone mobile, l’e-mail et l’activité sont pré-remplis. Complétez les autres rubriques, les choix fiscaux, les annexes et la signature avant dépôt. Indiquez NOT APPLICABLE lorsque demandé pour une rubrique non applicable. Si un TIN existe déjà, faites vérifier la démarche de mise à jour sans demander un second numéro.",
      fill: { url: bwIndividual.url, fields: {
        nom: { page: 0, x: 193.38, y: 337, w: 0, boxes: [193.38, 208.38, 222.88, 237.38, 252.38, 267.38, 282.38, 297.38, 312.38, 327.38, 342.38, 357.38, 372.38, 387.38, 402.38, 417.38, 432.38, 447.38, 462.38, 477.38, 492.38, 507.38, 522.38, 537.38, 552.38, 567.38] },
        prenoms: { page: 0, x: 193.38, y: 318, w: 0, boxes: [193.38, 208.38, 222.88, 237.38, 252.38, 267.38, 282.38, 297.38, 312.38, 327.38, 342.38, 357.38, 372.38, 387.38, 402.38, 417.38, 432.38, 447.38, 462.38, 477.38, 492.38, 507.38, 522.38, 537.38, 552.38, 567.38] },
        nationalite: { page: 0, x: 194.38, y: 219, w: 0, boxes: [194.38, 209.38, 223.88, 238.38, 253.38, 268.38, 283.38, 298.38, 313.38, 328.38, 343.38, 358.38, 373.38, 388.38, 403.38, 418.38, 433.38, 448.38, 463.38, 478.38, 493.38, 508.38, 523.38, 538.38, 553.38, 568.38] },
        telephone: { page: 1, x: 462.38, y: 587, w: 0, boxes: [462.38, 477.38, 492.38, 507.38, 522.38, 537.38, 552.38, 567.38] },
        email: { page: 1, x: 118.38, y: 547, w: 0, boxes: [118.38, 132.88, 147.38, 162.38, 177.38, 192.38, 207.38, 222.38, 237.38, 252.38, 267.38, 282.38, 297.38, 312.38, 327.38, 342.38, 357.38, 372.38, 387.38, 402.38, 417.38, 432.38, 447.38, 462.38, 477.38, 492.38, 507.38, 522.38, 537.38, 552.38, 567.38] },
        activite: { page: 1, x: 25, y: 407, w: 540 },
      } },
    },
  ],
};

/** Which DFE variant applies: individual entrepreneurs use the "personnes physiques" form. */
export function entityType(legalForm: string | null | undefined): "PM" | "PP" {
  return legalForm && /^(EI|ENTREPRENANT|PP)$/i.test(legalForm) ? "PP" : "PM";
}

/** Only the fields that the given form can place, in display order. */
export function fieldsOf(form: OfficialForm): FieldKey[] {
  return form.fill ? (Object.keys(form.fill.fields) as FieldKey[]) : [];
}
