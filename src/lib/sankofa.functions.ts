import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sankofaGet, type SankofaCountry } from "./sankofa.server";
import { publicCountryCode } from "./security-input";

export const getSankofaCountry = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ code: publicCountryCode }).parse(d))
  .handler(async ({ data }) => sankofaGet<SankofaCountry>(`/countries/${data.code.toUpperCase()}`));

export const getSankofaStatus = createServerFn({ method: "GET" }).handler(async () => {
  const r = await sankofaGet<SankofaCountry[]>("/countries");
  return r.ok ? { connected: true as const, countries: r.data.length } : { connected: false as const, reason: r.reason };
});
