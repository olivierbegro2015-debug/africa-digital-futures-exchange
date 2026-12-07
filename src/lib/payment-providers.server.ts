import { expectedPayment, isVerifiedCinetPayPayment, isVerifiedWavePayment, type ExpectedPayment } from "./payment-verification";

// Read-only provider checks, intentionally not exposed as payable endpoints.
// Activation waits for validated offers, durable orders, signed callbacks and
// idempotent reconciliation. No payment status or case is modified here.
export async function verifyWavePayment(expected: ExpectedPayment): Promise<boolean> {
  const e = expectedPayment.parse(expected);
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["UDC_WAVE_BUSINESS_PAYMENTS_API_KEY"];
  if (!gatewayKey || !connectionKey) throw new Error("Wave Business non configuré");
  const response = await fetch(`https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions/search?client_reference=${encodeURIComponent(e.reference)}`, {
    headers: { Authorization: `Bearer ${gatewayKey}`, "X-Connection-Api-Key": connectionKey }, cache: "no-store", redirect: "manual",
  });
  if (!response.ok) {
    const body = (await response.text()).replaceAll(gatewayKey, "[redacted]").replaceAll(connectionKey, "[redacted]");
    console.error(`Wave verification failed (${response.status}): ${body}`);
    throw new Error(`Wave verification failed (${response.status}): ${body}`);
  }
  const raw: unknown = await response.json();
  if (!raw || typeof raw !== "object" || !("result" in raw) || !Array.isArray(raw.result)) return false;
  return raw.result.some((p: unknown) => isVerifiedWavePayment(p, e));
}

export async function verifyCinetPayPayment(expected: ExpectedPayment): Promise<boolean> {
  const e = expectedPayment.parse(expected);
  const key = process.env["CINETPAY_API_KEY"], site = process.env["CINETPAY_SITE_ID"];
  if (!key || !site) throw new Error("CinetPay non configuré");
  // CinetPay's documented authentication is in the JSON body; this is not
  // supported by the custom connector credential injection scheme.
  const response = await fetch("https://api-checkout.cinetpay.com/v2/payment/check", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apikey: key, site_id: site, transaction_id: e.reference }), cache: "no-store", redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const body = (await response.text()).replaceAll(key, "[redacted]");
    console.error(`CinetPay verification failed (${response.status}): ${body}`);
    throw new Error(`CinetPay verification failed (${response.status}): ${body}`);
  }
  return isVerifiedCinetPayPayment(await response.json(), e.reference, e);
}