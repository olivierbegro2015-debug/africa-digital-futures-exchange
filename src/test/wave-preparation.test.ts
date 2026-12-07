import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyWavePayment } from "@/lib/payment-providers.server";

// Transport fixtures, not credentials: every fetch is intercepted.
const expected = { reference: "EDFE-TEST-NO-PAYMENT-001", amount: 5000, currency: "XOF" as const };
const completed = { client_reference: expected.reference, amount: "5000", currency: "XOF", payment_status: "succeeded", checkout_status: "complete" };
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("LOVABLE_API_KEY", "fictitious-gateway-credential-not-valid");
  vi.stubEnv("UDC_WAVE_BUSINESS_PAYMENTS_API_KEY", "fictitious-wave-credential-not-valid");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("Wave Business preparation, never collecting funds", () => {
  it("only searches the exact fictitious reference through the linked connector", async () => {
    fetchMock.mockResolvedValue(Response.json({ result: [completed] }));
    expect(await verifyWavePayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("Missing verification request");
    const [url, options] = call;
    expect(url).toBe(`https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions/search?client_reference=${expected.reference}`);
    expect(options?.method ?? "GET").toBe("GET");
    expect(options?.body).toBeUndefined();
    expect(options?.headers).toEqual({
      Authorization: "Bearer fictitious-gateway-credential-not-valid",
      "X-Connection-Api-Key": "fictitious-wave-credential-not-valid",
    });
    expect(options?.cache).toBe("no-store");
    expect(options?.redirect).toBe("manual");
  });

  it("encodes the reference instead of letting it change the search", async () => {
    fetchMock.mockResolvedValue(Response.json({ result: [] }));
    expect(await verifyWavePayment({ ...expected, reference: "EDFE-TEST&amount=1" })).toBe(false);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions/search?client_reference=EDFE-TEST%26amount%3D1");
  });

  it.each(["LOVABLE_API_KEY", "UDC_WAVE_BUSINESS_PAYMENTS_API_KEY"])("stops before any request when %s is absent", async (name) => {
    vi.stubEnv(name, "");
    await expect(verifyWavePayment(expected)).rejects.toThrow("Wave Business non configuré");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { ...expected, reference: "" },
    { ...expected, amount: 0 },
    { ...expected, amount: 5000.5 },
  ])("rejects invalid expected values before making a request", async (value) => {
    await expect(verifyWavePayment(value)).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["pending payment", { ...completed, payment_status: "processing" }],
    ["incomplete checkout", { ...completed, checkout_status: "open" }],
    ["wrong reference", { ...completed, client_reference: "OTHER" }],
    ["wrong amount", { ...completed, amount: "4995" }],
    ["wrong currency", { ...completed, currency: "XAF" }],
    ["redirect claim", { paid: true }],
  ])("does not confirm %s", async (_label, value) => {
    fetchMock.mockResolvedValue(Response.json({ result: [value] }));
    expect(await verifyWavePayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([null, {}, { result: [] }, { result: {} }])("does not confirm empty or malformed search results", async (value) => {
    fetchMock.mockResolvedValue(Response.json(value));
    expect(await verifyWavePayment(expected)).toBe(false);
  });

  it("ignores unrelated sessions and verifies only the exact completed match", async () => {
    fetchMock.mockResolvedValue(Response.json({ result: [{ ...completed, client_reference: "OTHER" }, completed] }));
    expect(await verifyWavePayment(expected)).toBe(true);
  });

  it("redacts both credentials on provider failure and never retries", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response("fictitious-gateway-credential-not-valid fictitious-wave-credential-not-valid", { status: 401 }));
    await expect(verifyWavePayment(expected)).rejects.toThrow("Wave verification failed (401): [redacted] [redacted]");
    expect(log).toHaveBeenCalledWith("Wave verification failed (401): [redacted] [redacted]");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not confirm or retry network errors", async () => {
    fetchMock.mockRejectedValue(new TypeError("Simulated network unavailable"));
    await expect(verifyWavePayment(expected)).rejects.toThrow("Simulated network unavailable");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not confirm invalid JSON", async () => {
    fetchMock.mockResolvedValue(new Response("invalid-json"));
    await expect(verifyWavePayment(expected)).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([401, 429, 503])("allows an explicit Wave recheck after HTTP %s, without automatic retries or direct API fallback", async (status) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock
      .mockResolvedValueOnce(new Response("Simulated Wave error", { status }))
      .mockResolvedValueOnce(Response.json({ result: [completed] }));
    await expect(verifyWavePayment(expected)).rejects.toThrow(`Wave verification failed (${status}): Simulated Wave error`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyWavePayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, options] of fetchMock.mock.calls) {
      expect(url).toBe(`https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions/search?client_reference=${expected.reference}`);
      expect(options?.method ?? "GET").toBe("GET");
      expect(options?.body).toBeUndefined();
    }
  });

  it.each(["expired", "cancelled"])("rejects a Wave %s checkout despite a succeeded claim, then verifies only a complete recheck", async (checkoutStatus) => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ result: [{ ...completed, checkout_status: checkoutStatus }] }))
      .mockResolvedValueOnce(Response.json({ result: [completed] }));
    expect(await verifyWavePayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyWavePayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("can explicitly recheck after invalid Wave JSON", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("invalid-json"))
      .mockResolvedValueOnce(Response.json({ result: [completed] }));
    await expect(verifyWavePayment(expected)).rejects.toThrow(SyntaxError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyWavePayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("can explicitly recheck after a malformed Wave result envelope", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ result: { ...completed } }))
      .mockResolvedValueOnce(Response.json({ result: [completed] }));
    expect(await verifyWavePayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyWavePayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});