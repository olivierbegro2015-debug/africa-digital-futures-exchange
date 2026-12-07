import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { countries, regions, type Country, type UiLang } from "@/lib/countries";
import { flagFor } from "@/lib/flags";
import { Button } from "@/components/ui/button";
import { selectCountryLanguage, UI_LANGS } from "@/lib/ui-lang";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { countryBrandLabel } from "@/lib/country-copy";

// Searchable country picker (header): switches to that country's site.
export function CountrySwitcher({ current }: { current?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const [languageCountry, setLanguageCountry] = useState<Country | null>(null);
  const navigate = useNavigate();
  const sel = countries.find((c) => c.code === current);
  const visitCountry = (country: Country, language?: UiLang) => {
    if (!selectCountryLanguage(country.code, language)) return;
    setLanguageCountry(null);
    setOpen(false);
    navigate({ to: "/pays/$code", params: { code: country.code } });
  };
  return (
    <>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label="Choisir un pays" className="h-auto shrink-0 gap-2 px-3 py-2 hover:border-primary">
          {sel ? <CountryFlag code={sel.code} fallback={sel.flag} /> : <Globe className="h-4 w-4" />}
          <span className="hidden sm:inline">{sel ? countryBrandLabel(sel) : "Choisir un pays"}</span>
          <ChevronDown className="h-4 w-4 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] p-0">
        <Command>
          <CommandInput placeholder="Pays, code ou identifiant (IFU, NINEA…)" />
          <CommandList className="max-h-80">
            <CommandEmpty>Aucun pays trouvé.</CommandEmpty>
            {regions.map((r) => (
              <CommandGroup key={r} heading={r}>
                {countries.filter((c) => c.region === r).sort((a, b) => a.name.localeCompare(b.name, "fr")).map((c) => (
                  <CommandItem key={c.code} value={`${c.name} ${c.code} ${c.taxId} ${c.brand}`} onSelect={() => {
                    if (c.uiLanguages.length > 1) { setOpen(false); setLanguageCountry(c); }
                    else visitCountry(c);
                  }}>
                    <CountryFlag code={c.code} fallback={c.flag} /><span className="min-w-0 flex-1">{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.brand}</span>
                    {c.code === current ? <Check className="h-4 w-4" /> : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
    <Dialog open={languageCountry !== null} onOpenChange={(isOpen) => { if (!isOpen) setLanguageCountry(null); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Choisir la langue</DialogTitle>
          <DialogDescription><span translate="no">{languageCountry?.name}</span> · Langues disponibles</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {languageCountry?.uiLanguages.map((language) => (
            <Button key={language} variant="outline" className="justify-between" onClick={() => visitCountry(languageCountry, language)}>
              <span translate="no" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>{UI_LANGS.find((item) => item.code === language)?.label}</span>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}

function CountryFlag({ code, fallback }: { code: string; fallback: string }) {
  const src = flagFor(code);
  return src ? <img src={src} alt="" aria-hidden="true" width={24} height={18} className="h-[18px] w-6 shrink-0 rounded-sm object-contain" /> : <span aria-hidden="true">{fallback}</span>;
}
