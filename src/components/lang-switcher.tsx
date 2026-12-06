import { Languages } from "lucide-react";
import { setUiLang, UI_LANGS, useUiLang } from "@/lib/ui-lang";
import type { UiLang } from "@/lib/countries";

export function LangSwitcher() {
  const lang = useUiLang();
  return (
    <label className="flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-2 text-sm" translate="no">
      <Languages className="h-4 w-4" aria-hidden />
      <span className="sr-only">Langue</span>
      <select aria-label="Langue" value={lang} onChange={(e) => setUiLang(e.target.value as UiLang)} className="bg-transparent text-sm font-medium outline-hidden">
        {UI_LANGS.map((l) => <option key={l.code} value={l.code}>{l.code.toUpperCase()} · {l.label}</option>)}
      </select>
    </label>
  );
}
