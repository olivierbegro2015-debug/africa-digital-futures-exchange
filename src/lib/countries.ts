// Country packs: local name of the DFE-equivalent procedure and tax identifier for all 54 African states.
// Only CI is validated by LEGALIS AFRICA; every other pack stays "à valider" until a local specialist confirms it.
export type Region = "Afrique de l’Ouest" | "Afrique centrale" | "Afrique du Nord" | "Afrique de l’Est" | "Afrique australe" | "Océan Indien";

type Row = [code: string, name: string, flag: string, region: Region, ohada: boolean, uemoa: boolean, procedure: string, taxId: string, taxIdLong: string, authority: string, lang: string];

const rows: Row[] = [
  ["ci", "Côte d’Ivoire", "🇨🇮", "Afrique de l’Ouest", true, true, "Déclaration fiscale d’existence", "DFE", "Numéro de compte contribuable (NCC)", "Direction Générale des Impôts (DGI)", "Français"],
  ["sn", "Sénégal", "🇸🇳", "Afrique de l’Ouest", true, true, "Déclaration d’existence et immatriculation NINEA", "NINEA", "Numéro d’identification national des entreprises et des associations", "Direction Générale des Impôts et des Domaines (DGID)", "Français"],
  ["bj", "Bénin", "🇧🇯", "Afrique de l’Ouest", true, true, "Immatriculation à l’IFU", "IFU", "Identifiant fiscal unique", "Direction Générale des Impôts (DGI)", "Français"],
  ["tg", "Togo", "🇹🇬", "Afrique de l’Ouest", true, true, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Office Togolais des Recettes (OTR)", "Français"],
  ["bf", "Burkina Faso", "🇧🇫", "Afrique de l’Ouest", true, true, "Déclaration d’existence fiscale et IFU", "IFU", "Identifiant financier unique", "Direction Générale des Impôts (DGI)", "Français"],
  ["ml", "Mali", "🇲🇱", "Afrique de l’Ouest", true, true, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Français"],
  ["ne", "Niger", "🇳🇪", "Afrique de l’Ouest", true, true, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Français"],
  ["gw", "Guinée-Bissau", "🇬🇼", "Afrique de l’Ouest", true, true, "Registo fiscal NIF", "NIF", "Número de identificação fiscal", "Direção Geral das Contribuições e Impostos", "Portugais"],
  ["cm", "Cameroun", "🇨🇲", "Afrique centrale", true, false, "Immatriculation et carte de contribuable NIU", "NIU", "Numéro d’identifiant unique", "Direction Générale des Impôts (DGI)", "Français"],
  ["ga", "Gabon", "🇬🇦", "Afrique centrale", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Français"],
  ["cg", "Congo", "🇨🇬", "Afrique centrale", true, false, "Immatriculation fiscale NIU", "NIU", "Numéro d’identification unique", "Direction Générale des Impôts et des Domaines", "Français"],
  ["cd", "RD Congo", "🇨🇩", "Afrique centrale", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro impôt / identification fiscale", "Direction Générale des Impôts (DGI)", "Français"],
  ["cf", "Centrafrique", "🇨🇫", "Afrique centrale", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts et des Domaines", "Français"],
  ["td", "Tchad", "🇹🇩", "Afrique centrale", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Français"],
  ["gq", "Guinée équatoriale", "🇬🇶", "Afrique centrale", true, false, "Registro fiscal NIF", "NIF", "Número de identificación fiscal", "Dirección General de Impuestos y Contribuciones", "Espagnol"],
  ["gn", "Guinée", "🇬🇳", "Afrique de l’Ouest", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Nationale des Impôts (DNI)", "Français"],
  ["km", "Comores", "🇰🇲", "Océan Indien", true, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Administration Générale des Impôts et Domaines", "Français"],
  ["ma", "Maroc", "🇲🇦", "Afrique du Nord", false, false, "Inscription à l’identifiant fiscal et ICE", "IF", "Identifiant fiscal et Identifiant commun de l’entreprise (ICE)", "Direction Générale des Impôts (DGI)", "Arabe / Français"],
  ["dz", "Algérie", "🇩🇿", "Afrique du Nord", false, false, "Déclaration d’existence et NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Arabe / Français"],
  ["tn", "Tunisie", "🇹🇳", "Afrique du Nord", false, false, "Déclaration d’existence et matricule fiscal", "MF", "Matricule fiscal", "Direction Générale des Impôts", "Arabe / Français"],
  ["ly", "Libye", "🇱🇾", "Afrique du Nord", false, false, "Tax registration", "TIN", "Tax identification number", "Tax Authority", "Arabe"],
  ["eg", "Égypte", "🇪🇬", "Afrique du Nord", false, false, "Tax card registration", "TRN", "Tax registration number", "Egyptian Tax Authority (ETA)", "Arabe"],
  ["mr", "Mauritanie", "🇲🇷", "Afrique de l’Ouest", false, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Arabe / Français"],
  ["ng", "Nigeria", "🇳🇬", "Afrique de l’Ouest", false, false, "TIN registration", "TIN", "Tax identification number", "Federal Inland Revenue Service (FIRS)", "Anglais"],
  ["gh", "Ghana", "🇬🇭", "Afrique de l’Ouest", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Ghana Revenue Authority (GRA)", "Anglais"],
  ["lr", "Liberia", "🇱🇷", "Afrique de l’Ouest", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Liberia Revenue Authority (LRA)", "Anglais"],
  ["sl", "Sierra Leone", "🇸🇱", "Afrique de l’Ouest", false, false, "TIN registration", "TIN", "Taxpayer identification number", "National Revenue Authority (NRA)", "Anglais"],
  ["gm", "Gambie", "🇬🇲", "Afrique de l’Ouest", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Gambia Revenue Authority (GRA)", "Anglais"],
  ["cv", "Cap-Vert", "🇨🇻", "Afrique de l’Ouest", false, false, "Registo fiscal NIF", "NIF", "Número de identificação fiscal", "Direção Nacional de Receitas do Estado", "Portugais"],
  ["st", "Sao Tomé-et-Principe", "🇸🇹", "Afrique centrale", false, false, "Registo fiscal NIF", "NIF", "Número de identificação fiscal", "Direção dos Impostos", "Portugais"],
  ["ke", "Kenya", "🇰🇪", "Afrique de l’Est", false, false, "KRA PIN registration", "KRA PIN", "Personal identification number", "Kenya Revenue Authority (KRA)", "Anglais / Swahili"],
  ["tz", "Tanzanie", "🇹🇿", "Afrique de l’Est", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Tanzania Revenue Authority (TRA)", "Anglais / Swahili"],
  ["ug", "Ouganda", "🇺🇬", "Afrique de l’Est", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Uganda Revenue Authority (URA)", "Anglais"],
  ["rw", "Rwanda", "🇷🇼", "Afrique de l’Est", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Rwanda Revenue Authority (RRA)", "Anglais / Français / Kinyarwanda"],
  ["bi", "Burundi", "🇧🇮", "Afrique de l’Est", false, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Office Burundais des Recettes (OBR)", "Français / Kirundi"],
  ["et", "Éthiopie", "🇪🇹", "Afrique de l’Est", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Ministry of Revenues", "Amharique / Anglais"],
  ["er", "Érythrée", "🇪🇷", "Afrique de l’Est", false, false, "Tax registration", "TIN", "Taxpayer identification number", "Inland Revenue Department", "Tigrinya / Anglais"],
  ["dj", "Djibouti", "🇩🇯", "Afrique de l’Est", false, false, "Immatriculation fiscale NIF", "NIF", "Numéro d’identification fiscale", "Direction des Impôts", "Français / Arabe"],
  ["so", "Somalie", "🇸🇴", "Afrique de l’Est", false, false, "Tax registration", "TIN", "Taxpayer identification number", "Ministry of Finance — Inland Revenue", "Somali / Arabe"],
  ["ss", "Soudan du Sud", "🇸🇸", "Afrique de l’Est", false, false, "TIN registration", "TIN", "Taxpayer identification number", "National Revenue Authority (NRA)", "Anglais"],
  ["sd", "Soudan", "🇸🇩", "Afrique du Nord", false, false, "Tax registration", "TIN", "Taxpayer identification number", "Taxation Chamber", "Arabe / Anglais"],
  ["ao", "Angola", "🇦🇴", "Afrique australe", false, false, "Registo fiscal NIF", "NIF", "Número de identificação fiscal", "Administração Geral Tributária (AGT)", "Portugais"],
  ["zm", "Zambie", "🇿🇲", "Afrique australe", false, false, "TPIN registration", "TPIN", "Taxpayer identification number", "Zambia Revenue Authority (ZRA)", "Anglais"],
  ["zw", "Zimbabwe", "🇿🇼", "Afrique australe", false, false, "Tax registration (BP number)", "TIN", "Business partner / taxpayer number", "Zimbabwe Revenue Authority (ZIMRA)", "Anglais"],
  ["mw", "Malawi", "🇲🇼", "Afrique australe", false, false, "TPIN registration", "TPIN", "Taxpayer identification number", "Malawi Revenue Authority (MRA)", "Anglais"],
  ["mz", "Mozambique", "🇲🇿", "Afrique australe", false, false, "Registo do NUIT", "NUIT", "Número único de identificação tributária", "Autoridade Tributária de Moçambique", "Portugais"],
  ["na", "Namibie", "🇳🇦", "Afrique australe", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Namibia Revenue Agency (NamRA)", "Anglais"],
  ["bw", "Botswana", "🇧🇼", "Afrique australe", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Botswana Unified Revenue Service (BURS)", "Anglais"],
  ["za", "Afrique du Sud", "🇿🇦", "Afrique australe", false, false, "Income tax registration", "Tax ref.", "Income tax reference number", "South African Revenue Service (SARS)", "Anglais"],
  ["ls", "Lesotho", "🇱🇸", "Afrique australe", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Revenue Services Lesotho (RSL)", "Anglais"],
  ["sz", "Eswatini", "🇸🇿", "Afrique australe", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Eswatini Revenue Service (ERS)", "Anglais"],
  ["mg", "Madagascar", "🇲🇬", "Océan Indien", false, false, "Immatriculation fiscale NIF et carte statistique", "NIF", "Numéro d’identification fiscale", "Direction Générale des Impôts (DGI)", "Malgache / Français"],
  ["mu", "Maurice", "🇲🇺", "Océan Indien", false, false, "TAN registration", "TAN", "Tax account number", "Mauritius Revenue Authority (MRA)", "Anglais / Français"],
  ["sc", "Seychelles", "🇸🇨", "Océan Indien", false, false, "TIN registration", "TIN", "Taxpayer identification number", "Seychelles Revenue Commission (SRC)", "Anglais / Français"],
];

export type UiLang = "fr" | "en" | "pt" | "es" | "ar";
// Supported interface languages, separate from the pack's administrative-language wording.
const languageCodes: Record<string, UiLang> = { Français: "fr", Anglais: "en", Portugais: "pt", Espagnol: "es", Arabe: "ar" };
const countryLanguages: Record<string, UiLang[]> = {
  cm: ["fr", "en"], gq: ["es", "fr", "pt"], bi: ["fr", "en"], km: ["fr", "ar"],
  // French is a service language here, not an official language.
  ma: ["ar"], dz: ["ar"], tn: ["ar"], mr: ["ar"],
};
const uiLanguagesOf = (code: string, lang: string): UiLang[] => {
  const supported = countryLanguages[code] ?? lang.split("/").flatMap((name) => {
    const language = languageCodes[name.trim()];
    return language ? [language] : [];
  });
  return supported.length ? supported : ["en"];
};

export type Country = {
  code: string; name: string; flag: string; region: Region; ohada: boolean; uemoa: boolean;
  procedure: string; taxId: string; taxIdLong: string; authority: string; lang: string;
  brand: string; validated: boolean; ui: UiLang; uiLanguages: UiLang[];
};

export const countries: Country[] = rows.map(([code, name, flag, region, ohada, uemoa, procedure, taxId, taxIdLong, authority, lang]) => ({
  code, name, flag, region, ohada, uemoa, procedure, taxId, taxIdLong, authority, lang,
  brand: `E-${taxId.replace(/\s+/g, "-").toUpperCase()}`,
  ui: uiLanguagesOf(code, lang)[0] ?? "en",
  uiLanguages: uiLanguagesOf(code, lang),
  validated: code === "ci",
}));

export const findCountry = (code: string) => countries.find((c) => c.code === code.toLowerCase());
export const regions: Region[] = ["Afrique de l’Ouest", "Afrique centrale", "Afrique du Nord", "Afrique de l’Est", "Afrique australe", "Océan Indien"];

export const goLive = [
  "Pack réglementaire validé par un spécialiste local",
  "Canal de dépôt et représentation licites",
  "Modèles et frais vérifiés auprès de sources fiables",
  "Politique de confidentialité et hébergement adaptés",
  "Tests fonctionnels concluants",
  "Responsable opérationnel local identifié",
  "Communication excluant tout faux statut institutionnel",
];
