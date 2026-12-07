import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { countries, regions } from "@/lib/countries";
import { flagFor } from "@/lib/flags";
import { Button } from "@/components/ui/button";
import { selectCountryLanguage } from "@/lib/ui-lang";

// Searchable country picker (header): switches to that country's site.
export function CountrySwitcher({ current }: { current?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const sel = countries.find((c) => c.code === current);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label="Choisir un pays" className="h-auto shrink-0 gap-2 px-3 py-2 hover:border-primary">
          {sel ? <CountryFlag code={sel.code} fallback={sel.flag} /> : <Globe className="h-4 w-4" />}
          <span className="hidden sm:inline">{sel ? sel.name : "Choisir un pays"}</span>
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
                  <CommandItem key={c.code} value={`${c.name} ${c.code} ${c.taxId} ${c.brand}`} onSelect={() => { selectCountryLanguage(c.code); setOpen(false); navigate({ to: "/pays/$code", params: { code: c.code } }); }}>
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
  );
}

function CountryFlag({ code, fallback }: { code: string; fallback: string }) {
  const src = flagFor(code);
  return src ? <img src={src} alt="" aria-hidden="true" width={24} height={18} className="h-[18px] w-6 shrink-0 rounded-sm object-contain" /> : <span aria-hidden="true">{fallback}</span>;
}
