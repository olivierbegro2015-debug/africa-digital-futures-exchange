import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyCinetPayPayment } from "@/lib/payment-providers.server";

// Fictional transport fixtures only: no actual credentials or provider calls.
const expected = { reference: "EDFE-TEST-FICTITIOUS-001", amount: 5000, currency: "XOF" as const };
const accepted = { code: "00", data: { amount: "5000", currency: "XOF", status: "ACCEPTED" } };
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("CINETPAY_API_KEY", "fictitious-test-credential-not-valid");
  vi.stubEnv("CINETPAY_SITE_ID", "fictitious-site");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("CinetPay preparation — intercepted requests, never collecting funds", () => {
  it("sends only one status check for the exact reference, not a payment creation", async () => {
    fetchMock.mockResolvedValue(Response.json(accepted));
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("Missing verification request");
    const [url, options] = call;
    expect(url).toBe("https://api-checkout.cinetpay.com/v2/payment/check");
    expect(options?.method).toBe("POST");
    expect(JSON.parse(String(options?.body))).toEqual({
      apikey: "fictitious-test-credential-not-valid", site_id: "fictitious-site", transaction_id: expected.reference,
    });
    expect(options?.cache).toBe("no-store");
    expect(options?.redirect).toBe("manual");
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it.each(["CINETPAY_API_KEY", "CINETPAY_SITE_ID"])("does not contact CinetPay when %s is absent", async (name) => {
    vi.stubEnv(name, "");
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow("CinetPay non configuré");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { ...expected, reference: "" },
    { ...expected, amount: 0 },
    { ...expected, amount: 5000.5 },
  ])("rejects invalid expected values before contacting the provider", async (value) => {
    await expect(verifyCinetPayPayment(value)).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["pending", { code: "201", data: { ...accepted.data, status: "WAITING_CUSTOMER_PAYMENT" } }],
    ["refused", { code: "627", data: { ...accepted.data, status: "REFUSED" } }],
    ["wrong amount", { code: "00", data: { ...accepted.data, amount: "4995" } }],
    ["wrong currency", { code: "00", data: { ...accepted.data, currency: "XAF" } }],
    ["redirect claim", { paid: true }],
    ["missing fields", { code: "00", data: {} }],
  ])("does not confirm %s responses", async (_label, response) => {
    fetchMock.mockResolvedValue(Response.json(response));
    expect(await verifyCinetPayPayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("handles provider errors without exposing the credential or retrying", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response("Invalid key fictitious-test-credential-not-valid", { status: 401 }));
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow("CinetPay verification failed (401): Invalid key [redacted]");
    expect(log).toHaveBeenCalledWith("CinetPay verification failed (401): Invalid key [redacted]");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not confirm or retry network failures", async () => {
    fetchMock.mockRejectedValue(new TypeError("Simulated network unavailable"));
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow("Simulated network unavailable");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not confirm invalid JSON", async () => {
    fetchMock.mockResolvedValue(new Response("not-json"));
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([401, 429, 503])("allows an explicit CinetPay recheck after HTTP %s, without automatic retries or payment creation", async (status) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock
      .mockResolvedValueOnce(new Response("Simulated CinetPay error", { status }))
      .mockResolvedValueOnce(Response.json(accepted));
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow(`CinetPay verification failed (${status}): Simulated CinetPay error`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, options] of fetchMock.mock.calls) {
      expect(url).toBe("https://api-checkout.cinetpay.com/v2/payment/check");
      expect(options?.method).toBe("POST");
      expect(JSON.parse(String(options?.body))).toEqual({
        apikey: "fictitious-test-credential-not-valid", site_id: "fictitious-site", transaction_id: expected.reference,
      });
    }
  });

  it.each(["627", "201"])("rejects CinetPay code %s in HTTP 200 despite an ACCEPTED claim, then verifies only code 00", async (code) => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ ...accepted, code }))
      .mockResolvedValueOnce(Response.json(accepted));
    expect(await verifyCinetPayPayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("can explicitly recheck after invalid CinetPay JSON", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("not-json"))
      .mockResolvedValueOnce(Response.json(accepted));
    await expect(verifyCinetPayPayment(expected)).rejects.toThrow(SyntaxError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("can explicitly recheck after missing CinetPay data", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ code: "00", data: null }))
      .mockResolvedValueOnce(Response.json(accepted));
    expect(await verifyCinetPayPayment(expected)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not confirm a CinetPay timeout and allows an explicit new check", async () => {
    fetchMock
      .mockRejectedValueOnce(new DOMException("Simulated verification timeout", "TimeoutError"))
      .mockResolvedValueOnce(Response.json(accepted));
    await expect(verifyCinetPayPayment(expected)).rejects.toMatchObject({ name: "TimeoutError" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await verifyCinetPayPayment(expected)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});