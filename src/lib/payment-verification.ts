import { z } from "zod";

// Preparation only: no checkout creation, activation, entitlement or billing.
export const expectedPayment = z.object({
  reference: z.string().min(1).max(100),
  amount: z.number().int().positive(),
  currency: z.literal("XOF"),
});
export type ExpectedPayment = z.infer<typeof expectedPayment>;

const wavePayment = z.object({
  client_reference: z.string(), amount: z.string(), currency: z.string(),
  payment_status: z.string(), checkout_status: z.string(),
});
const cinetPayment = z.object({ code: z.string(), data: z.object({
  amount: z.union([z.string(), z.number()]), currency: z.string(), status: z.string(),
}) });

export function isVerifiedWavePayment(raw: unknown, expected: ExpectedPayment): boolean {
  const e = expectedPayment.parse(expected), result = wavePayment.safeParse(raw);
  if (!result.success) return false;
  const p = result.data;
  return p.client_reference === e.reference && p.currency === e.currency && Number(p.amount) === e.amount
    && p.payment_status === "succeeded" && p.checkout_status === "complete";
}

// CinetPay check responses do not echo the reference: the server must request
// the exact stored reference, never trust a browser redirect or callback status.
export function isVerifiedCinetPayPayment(raw: unknown, requestedReference: string, expected: ExpectedPayment): boolean {
  const e = expectedPayment.parse(expected), result = cinetPayment.safeParse(raw);
  if (!result.success || requestedReference !== e.reference) return false;
  const p = result.data;
  return p.code === "00" && p.data.status === "ACCEPTED" && p.data.currency === e.currency && Number(p.data.amount) === e.amount;
}