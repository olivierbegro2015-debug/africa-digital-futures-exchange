import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyCinetPayPayment, verifyWavePayment } from "@/lib/payment-providers.server";

// All requests are intercepted. These fixtures cannot contact a payment provider.
const expected = { reference: "EDFE-SIMULATED-JOURNEY-001", amount: 5000, currency: "XOF" as const };
const fetchMock = vi.fn<typeof fetch>();

const providers = [
  {
    name: "Wave Business",
    verify: verifyWavePayment,
    method: "GET",
    url: `https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions/search?client_reference=${expected.reference}`,
    pending: { result: [{ client_reference: expected.reference, amount: "5000", currency: "XOF", payment_status: "processing", checkout_status: "open" }] },
    refused: { result: [{ client_reference: expected.reference, amount: "5000", currency: "XOF", payment_status: "failed", checkout_status: "complete" }] },
    accepted: { result: [{ client_reference: expected.reference, amount: "5000", currency: "XOF", payment_status: "succeeded", checkout_status: "complete" }] },
  },
  {
    name: "CinetPay",
    verify: verifyCinetPayPayment,
    method: "POST",
    url: "https://api-checkout.cinetpay.com/v2/payment/check",
    pending: { code: "00", data: { amount: "5000", currency: "XOF", status: "WAITING_CUSTOMER_PAYMENT" } },
    refused: { code: "627", data: { amount: "5000", currency: "XOF", status: "REFUSED" } },
    accepted: { code: "00", data: { amount: "5000", currency: "XOF", status: "ACCEPTED" } },
  },
];

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("LOVABLE_API_KEY", "fictitious-gateway-not-valid");
  vi.stubEnv("UDC_WAVE_BUSINESS_PAYMENTS_API_KEY", "fictitious-wave-not-valid");
  vi.stubEnv("CINETPAY_API_KEY", "fictitious-cinetpay-not-valid");
  vi.stubEnv("CINETPAY_SITE_ID", "fictitious-site");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

describe.each(providers)("$name — simulated verification journeys only", (provider) => {
  // Also prove that every step uses the read-only check, never checkout creation.
  function expectOnlyChecks(count: number) {
    expect(fetchMock).toHaveBeenCalledTimes(count);
    for (const [url, options] of fetchMock.mock.calls) {
      expect(url).toBe(provider.url);
      expect(options?.method ?? "GET").toBe(provider.method);
      if (provider.method === "GET") {
        expect(options?.body).toBeUndefined();
      } else {
        expect(JSON.parse(String(options?.body))).toEqual({
          apikey: "fictitious-cinetpay-not-valid", site_id: "fictitious-site", transaction_id: expected.reference,
        });
      }
    }
  }

  it("keeps waiting unconfirmed, then confirms only a later accepted check", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json(provider.pending))
      .mockResolvedValueOnce(Response.json(provider.accepted));
    expect(await provider.verify(expected)).toBe(false);
    expect(await provider.verify(expected)).toBe(true);
    expectOnlyChecks(2);
  });

  it("keeps a refusal unconfirmed on repeated checks", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json(provider.refused))
      .mockResolvedValueOnce(Response.json(provider.refused));
    expect(await provider.verify(expected)).toBe(false);
    expect(await provider.verify(expected)).toBe(false);
    expectOnlyChecks(2);
  });

  it("allows an explicit new check after a network error without automatic retry", async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError("Simulated network interruption"))
      .mockResolvedValueOnce(Response.json(provider.accepted));
    await expect(provider.verify(expected)).rejects.toThrow("Simulated network interruption");
    expectOnlyChecks(1);
    expect(await provider.verify(expected)).toBe(true);
    expectOnlyChecks(2);
  });

  it("rechecks repeated confirmations without creating any payment request", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json(provider.accepted))
      .mockResolvedValueOnce(Response.json(provider.accepted));
    expect(await provider.verify(expected)).toBe(true);
    expect(await provider.verify(expected)).toBe(true);
    expectOnlyChecks(2);
  });
});