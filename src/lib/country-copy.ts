import type { Country, UiLang } from "./countries";
import { createElement, Fragment, type ReactNode } from "react";

// Short label is only for navigation/branding, never administrative documents.
export const countryBrandLabel = (c: Country): string => c.code === "ci" ? "CI" : c.name;

// Country home headline, written in the country's first official language (like SANKOFA ONE).
const lead = (c: Country, suffix: string): ReactNode => createElement(Fragment, null, createElement("span", null, c.procedure), suffix);
const copy: Record<UiLang, { kicker: (c: Country) => string; title: (c: Country) => string; lead: (c: Country) => ReactNode; cta: string; second: string }> = {
  fr: { kicker: (c) => `${countryBrandLabel(c)} · ${c.authority}`, title: (c) => `Votre ${c.taxId}, préparé et suivi jusqu’à l’original.`, lead: (c) => lead(c, " : diagnostic, pièces, formulaires, dépôt par canal autorisé et remise des documents délivrés."), cta: "Faire mon diagnostic", second: "Nos expertises" },
  en: { kicker: (c) => `${countryBrandLabel(c)} · ${c.authority}`, title: (c) => `Your ${c.taxId}, prepared and tracked to the original.`, lead: (c) => lead(c, ": assessment, documents, forms, filing through authorised channels and delivery of the issued certificate."), cta: "Start my assessment", second: "Our services" },
  pt: { kicker: (c) => `${countryBrandLabel(c)} · ${c.authority}`, title: (c) => `O seu ${c.taxId}, preparado e acompanhado até ao original.`, lead: (c) => lead(c, ": diagnóstico, documentos, formulários, entrega por canal autorizado e receção dos documentos emitidos."), cta: "Fazer o diagnóstico", second: "Os nossos serviços" },
  es: { kicker: (c) => `${countryBrandLabel(c)} · ${c.authority}`, title: (c) => `Su ${c.taxId}, preparado y seguido hasta el original.`, lead: (c) => lead(c, ": diagnóstico, documentos, formularios, presentación por canal autorizado y entrega de los documentos emitidos."), cta: "Hacer mi diagnóstico", second: "Nuestros servicios" },
  ar: { kicker: (c) => `${countryBrandLabel(c)} · ${c.authority}`, title: (c) => `رقمكم الضريبي ${c.taxId}، يُعدّ ويُتابَع حتى استلام الأصل.`, lead: (c) => lead(c, ": تشخيص، وثائق، استمارات، إيداع عبر القنوات المرخّصة وتسليم الوثائق الصادرة."), cta: "ابدأ التشخيص", second: "خدماتنا" },
};

export const countryCopy = (c: Country, lang: UiLang = c.ui) => copy[lang];
