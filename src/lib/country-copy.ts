import type { Country, UiLang } from "./countries";

// Country home headline, written in the country's first official language (like SANKOFA ONE).
const copy: Record<UiLang, { kicker: (c: Country) => string; title: (c: Country) => string; lead: (c: Country) => string; cta: string; second: string }> = {
  fr: { kicker: (c) => `${c.name} · ${c.authority}`, title: (c) => `Votre ${c.taxId}, préparé et suivi jusqu’à l’original.`, lead: (c) => `${c.procedure} : diagnostic, pièces, formulaires, dépôt par canal autorisé et remise des documents délivrés.`, cta: "Faire mon diagnostic", second: "Nos expertises" },
  en: { kicker: (c) => `${c.name} · ${c.authority}`, title: (c) => `Your ${c.taxId}, prepared and tracked to the original.`, lead: (c) => `${c.procedure}: assessment, documents, forms, filing through authorised channels and delivery of the issued certificate.`, cta: "Start my assessment", second: "Our services" },
  pt: { kicker: (c) => `${c.name} · ${c.authority}`, title: (c) => `O seu ${c.taxId}, preparado e acompanhado até ao original.`, lead: (c) => `${c.procedure}: diagnóstico, documentos, formulários, entrega por canal autorizado e receção dos documentos emitidos.`, cta: "Fazer o diagnóstico", second: "Os nossos serviços" },
  es: { kicker: (c) => `${c.name} · ${c.authority}`, title: (c) => `Su ${c.taxId}, preparado y seguido hasta el original.`, lead: (c) => `${c.procedure}: diagnóstico, documentos, formularios, presentación por canal autorizado y entrega de los documentos emitidos.`, cta: "Hacer mi diagnóstico", second: "Nuestros servicios" },
  ar: { kicker: (c) => `${c.name} · ${c.authority}`, title: (c) => `رقمكم الضريبي ${c.taxId}، يُعدّ ويُتابَع حتى استلام الأصل.`, lead: (c) => `${c.procedure}: تشخيص، وثائق، استمارات، إيداع عبر القنوات المرخّصة وتسليم الوثائق الصادرة.`, cta: "ابدأ التشخيص", second: "خدماتنا" },
};

export const countryCopy = (c: Country, lang: UiLang = c.ui) => copy[lang];
