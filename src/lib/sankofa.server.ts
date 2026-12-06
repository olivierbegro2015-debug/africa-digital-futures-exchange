// Server-only client for the SANKOFA ONE public API (catalog:read scope). Key: SANKOFA_ONE_API_KEY.
const BASE = "https://www.sankofaone.com/api/public/v1";

export type SankofaCountry = {
  code: string; name: string; currency: string; ohada: boolean; serviceLevel: string;
  desk: string | null; officialSource: string | null; sourcesConfirmed: boolean;
  steps?: string[]; documentsReceived?: { label: string; optional: boolean }[];
};

export async function sankofaGet<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; reason: "no_key" | "unavailable" }> {
  const key = process.env["SANKOFA_ONE_API_KEY"];
  if (!key) return { ok: false, reason: "no_key" };
  try {
    const res = await fetch(`${BASE}${path}`, { headers: { Authorization: `Bearer ${key}` } });
    if (!res.ok) {
      console.error("sankofa api", path, res.status);
      return { ok: false, reason: "unavailable" };
    }
    const body = (await res.json()) as { data: T };
    return { ok: true, data: body.data };
  } catch (e) {
    console.error("sankofa api", path, (e as Error).message);
    return { ok: false, reason: "unavailable" };
  }
}
