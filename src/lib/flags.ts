// Real flag images avoid platform-dependent emoji rendering in the country selector.
const pointers = import.meta.glob<{ url: string }>("../assets/flags/*.svg.asset.json", { eager: true, import: "default" });

export function flagFor(code: string): string | undefined {
  return Object.entries(pointers).find(([path]) => path.endsWith(`/${code}.svg.asset.json`))?.[1].url;
}