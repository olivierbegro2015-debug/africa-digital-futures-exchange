import type { Country } from "./countries";

export type Deadline = { date: Date; label: string };

// Indicative recurring tax deadlines per country pack; confirmed only once the country is validated.
export function taxRules(country: Country) {
  const vatDay = country.uemoa || country.ohada ? 15 : 20;
  const annual = country.ohada ? { month: 3, day: 30, label: "Dépôt des états financiers annuels" } : { month: 5, day: 30, label: "Déclaration annuelle de résultat" };
  return { vatDay, annual };
}

// Next `count` deadlines on or after `from` (registration date or today).
export function nextDeadlines(country: Country, from: Date, count = 4): Deadline[] {
  const { vatDay, annual } = taxRules(country);
  const out: Deadline[] = [];
  const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  for (let m = 0; m < 14; m++) {
    const y = start.getUTCFullYear(); const mo = start.getUTCMonth() + m;
    const vat = new Date(Date.UTC(y, mo, vatDay));
    if (vat >= start) out.push({ date: vat, label: "Déclaration mensuelle de TVA et retenues" });
    const a = new Date(Date.UTC(y, mo, annual.day));
    if (a.getUTCMonth() === annual.month && a >= start) out.push({ date: a, label: annual.label });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, count);
}
