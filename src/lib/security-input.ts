import { z } from "zod";
import { findCountry } from "./countries";

export const publicCountryCode = z.string().regex(/^[a-z]{2}$/i)
  .transform((code) => code.toLowerCase())
  .refine((code) => Boolean(findCountry(code)), "Unsupported country");

export const djeliRequest = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) })).min(1).max(12),
  page: z.string().max(200), country: z.string().max(60).optional(),
}).refine((data) => data.messages.at(-1)?.role === "user", "A user question is required");

// Browser-supplied history and navigation are quoted data, never model authority.
export function djeliInput(data: z.infer<typeof djeliRequest>) {
  return [{ role: "user" as const, content: JSON.stringify({
    untrustedContext: { page: data.page, country: data.country ?? null, transcript: data.messages.slice(0, -1) },
    question: data.messages.at(-1)?.content ?? "",
  }) }];
}

export function canAnalyzeDocument(ownerId: string, callerId: string) {
  return ownerId === callerId;
}