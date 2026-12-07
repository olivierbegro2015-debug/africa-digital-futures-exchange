import { describe, expect, it } from "vitest";
import { demoAmount, initialDemoState, paymentDemoReducer, type DemoProvider, type DemoState } from "@/lib/payment-demo";

describe.each<DemoProvider>(["wave", "cinetpay"])("%s in-memory demo", (provider) => {
  const initial: DemoState = { ...initialDemoState, provider };
  it("starts a fictitious attempt in waiting state", () => {
    expect(paymentDemoReducer(initial, { type: "start" })).toEqual({ provider, status: "pending", attempts: 1 });
  });
  it("moves waiting to a simulated refusal", () => {
    const pending = paymentDemoReducer(initial, { type: "start" });
    expect(paymentDemoReducer(pending, { type: "refuse" })).toEqual({ provider, status: "refused", attempts: 1 });
  });
  it("moves waiting to a simulated provider error", () => {
    const pending = paymentDemoReducer(initial, { type: "start" });
    expect(paymentDemoReducer(pending, { type: "fail" })).toEqual({ provider, status: "error", attempts: 1 });
  });
  it.each(["refused", "error"] as const)("retries %s explicitly, preserving the provider", (status) => {
    expect(paymentDemoReducer({ provider, status, attempts: 1 }, { type: "retry" })).toEqual({ provider, status: "pending", attempts: 2 });
  });
  it("does not double-start or retry a pending attempt", () => {
    const pending = paymentDemoReducer(initial, { type: "start" });
    expect(paymentDemoReducer(pending, { type: "start" })).toBe(pending);
    expect(paymentDemoReducer(pending, { type: "retry" })).toBe(pending);
  });
  it("does not refuse an unstarted demo", () => {
    expect(paymentDemoReducer(initial, { type: "refuse" })).toBe(initial);
  });
  it("resets attempts and errors without changing the provider", () => {
    expect(paymentDemoReducer({ provider, status: "error", attempts: 3 }, { type: "reset" })).toEqual(initial);
  });
  it("changing providers discards the previous simulated attempt", () => {
    const other = provider === "wave" ? "cinetpay" : "wave";
    expect(paymentDemoReducer({ provider, status: "refused", attempts: 2 }, { type: "provider", provider: other })).toEqual({ provider: other, status: "idle", attempts: 0 });
  });
});

it("uses an explicitly fictitious 5000 FCFA amount, not a billable offer", () => {
  expect(demoAmount).toBe(5000);
});