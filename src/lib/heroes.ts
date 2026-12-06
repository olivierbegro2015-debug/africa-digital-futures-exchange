// Per-country hero photos (same set as SANKOFA ONE), stored as CDN asset pointers.
const pointers = import.meta.glob<{ url: string }>("../assets/heroes/*.json", { eager: true, import: "default" });

export function heroFor(code: string): string | undefined {
  return Object.entries(pointers).find(([path]) => path.endsWith(`/${code}.json`))?.[1].url;
}
