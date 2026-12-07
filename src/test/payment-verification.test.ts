import { describe, expect, it } from "vitest";
import { isVerifiedCinetPayPayment, isVerifiedWavePayment } from "@/lib/payment-verification";

const expected = { reference: "fictitious-order", amount: 5000, currency: "XOF" as const };
const wave = { client_reference: expected.reference, amount: "5000", currency: "XOF", payment_status: "succeeded", checkout_status: "complete" };
const cinet = { code: "00", data: { amount: "5000", currency: "XOF", status: "ACCEPTED" } };
describe("prepared payment verification, without transactions", () => {
  it("requires the exact Wave reference, amount, currency and confirmed state", () => {
    expect(isVerifiedWavePayment(wave, expected)).toBe(true);
    expect(isVerifiedWavePayment({ ...wave, client_reference: "other" }, expected)).toBe(false);
    expect(isVerifiedWavePayment({ ...wave, amount: "4995" }, expected)).toBe(false);
    expect(isVerifiedWavePayment({ ...wave, currency: "XAF" }, expected)).toBe(false);
    expect(isVerifiedWavePayment({ ...wave, payment_status: "processing" }, expected)).toBe(false);
  });
  it("requires a CinetPay server check for the stored reference and exact amount", () => {
    expect(isVerifiedCinetPayPayment(cinet, expected.reference, expected)).toBe(true);
    expect(isVerifiedCinetPayPayment(cinet, "other", expected)).toBe(false);
    expect(isVerifiedCinetPayPayment({ ...cinet, data: { ...cinet.data, amount: "100" } }, expected.reference, expected)).toBe(false);
    expect(isVerifiedCinetPayPayment({ ...cinet, data: { ...cinet.data, status: "WAITING_CUSTOMER_PAYMENT" } }, expected.reference, expected)).toBe(false);
    expect(isVerifiedCinetPayPayment({ ...cinet, data: { ...cinet.data, currency: "XAF" } }, expected.reference, expected)).toBe(false);
  });
  it("does not accept redirect claims or malformed provider responses", () => {
    expect(isVerifiedWavePayment({ paid: true }, expected)).toBe(false);
    expect(isVerifiedCinetPayPayment({ paid: true }, expected.reference, expected)).toBe(false);
  });
});