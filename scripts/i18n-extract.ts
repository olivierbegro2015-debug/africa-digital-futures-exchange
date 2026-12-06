// Regenerates src/lib/i18n/ui.{en,pt,es,ar}.json: French reference strings (from a crawl of public pages
// passed as argv[2] and from source files) translated once via the Lovable AI Gateway. Existing entries are kept.
// Usage: bun scripts/i18n-extract.ts /tmp/browser/i18n/crawl.json
import { Glob } from "bun";

const crawl: string[] = process.argv[2] ? await Bun.file(process.argv[2]).json() : [];
const src = new Set<string>(crawl);
const files = [...new Glob("src/{routes,components,lib}/**/*.{ts,tsx}").scanSync()].filter((f) => !/components\/ui\/|integrations|\.server\.|\.functions\.|i18n|dom-translate|error|test/.test(f));
for (const f of files) {
  const code = await Bun.file(f).text();
  for (const m of code.matchAll(/>([^<>{}]*[A-Za-zÀ-ÿ][^<>{}]*)</g)) src.add(m[1]!);
  for (const m of code.matchAll(/(["`])((?:(?!\1)[^\\$\n]){2,300})\1/g)) src.add(m[2]!);
}
const looksFrench = (s: string) =>
  /\p{L}/u.test(s) && !/^[a-z0-9_\-/.:@#\[\]()!*=,&%]+$/i.test(s) && !/^(https?:|\/|@\/|\.\/)/.test(s) &&
  !/\b(flex|grid|px-|py-|text-|bg-|rounded|border|mt-|gap-|w-|h-)\S*/.test(s) &&
  (/\s/.test(s) || /[à-ÿ’]/.test(s) || /^[A-ZÉ][a-zé]+$/.test(s));
const refs = [...src].map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => s.length >= 2 && s.length <= 400 && looksFrench(s));
const unique = [...new Set(refs)].sort();
console.log("reference strings:", unique.length);

const LANGS = { en: "English", pt: "European/African Portuguese", es: "Spanish", ar: "Modern Standard Arabic" } as const;
async function translate(batch: string[], lang: string): Promise<Record<string, string>> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env["LOVABLE_API_KEY"]}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-3.8-flash",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `You translate the French interface of a professional African tax-registration service (LEGALIS AFRICA) into ${lang}. Return a JSON object mapping each French input string exactly to its translation. Keep brand names (E-DFE, E-IFU, SANKOFA ONE, FISCALIS 360, LEGALIS AFRICA), acronyms (DGI, NCC, IFU, NINEA, NIF, OHADA, UEMOA), numbers, emojis and punctuation style. Strings already in the target language or not French stay unchanged. Formal register.` },
        { role: "user", content: JSON.stringify(batch) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`gateway ${res.status}`);
  const j = await res.json();
  return JSON.parse(j.choices[0].message.content);
}
for (const [code, name] of Object.entries(LANGS)) {
  const path = `src/lib/i18n/ui.${code}.json`;
  const dict: Record<string, string> = await Bun.file(path).json().catch(() => ({}));
  const todo = unique.filter((s) => !(s in dict));
  const batches: string[][] = [];
  for (let i = 0; i < todo.length; i += 120) batches.push(todo.slice(i, i + 120));
  await Promise.all(batches.map(async (b) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try { const out = await translate(b, name); for (const s of b) if (typeof out[s] === "string" && out[s].trim()) dict[s] = out[s].trim(); return; }
      catch (e) { console.error(code, "retry", (e as Error).message); }
    }
  }));
  const sorted = Object.fromEntries(Object.entries(dict).filter(([k, v]) => k !== v).sort(([a], [b]) => a.localeCompare(b)));
  await Bun.write(path, JSON.stringify(sorted, null, 0));
  console.log(code, Object.keys(sorted).length);
}
