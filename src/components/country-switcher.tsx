import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { countries, regions } from "@/lib/countries";

// Searchable country picker (header): switches to that country's site.
export function CountrySwitcher({ current }: { current?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const sel = countries.find((c) => c.code === current);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button aria-label="Choisir un pays" className="flex shrink-0 items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:border-primary">
          {sel ? <span>{sel.flag}</span> : <Globe className="h-4 w-4" />}
          <span className="hidden sm:inline">{sel ? sel.name : "Choisir un pays"}</span>
          <ChevronDown className="h-4 w-4 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <Command>
          <CommandInput placeholder="Pays, code ou identifiant (IFU, NINEA…)" />
          <CommandList className="max-h-80">
            <CommandEmpty>Aucun pays trouvé.</CommandEmpty>
            {regions.map((r) => (
              <CommandGroup key={r} heading={r}>
                {countries.filter((c) => c.region === r).sort((a, b) => a.name.localeCompare(b.name, "fr")).map((c) => (
                  <CommandItem key={c.code} value={`${c.name} ${c.code} ${c.taxId} ${c.brand}`} onSelect={() => { setOpen(false); navigate({ to: "/pays/$code", params: { code: c.code } }); }}>
                    <span>{c.flag}</span><span className="flex-1">{c.name}</span>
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
