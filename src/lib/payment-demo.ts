// Browser-safe simulation only. No provider, storage, order or entitlement calls.
export type DemoProvider = "wave" | "cinetpay";
export type DemoStatus = "idle" | "pending" | "refused" | "error";
export type DemoState = { provider: DemoProvider; status: DemoStatus; attempts: number };
export type DemoEvent =
  | { type: "provider"; provider: DemoProvider }
  | { type: "start" | "refuse" | "fail" | "retry" | "reset" };

export const initialDemoState: DemoState = { provider: "wave", status: "idle", attempts: 0 };
export const demoAmount = 5000;

export function paymentDemoReducer(state: DemoState, event: DemoEvent): DemoState {
  if (event.type === "provider") {
    return event.provider === state.provider ? state : { provider: event.provider, status: "idle", attempts: 0 };
  }
  if (event.type === "reset") return { provider: state.provider, status: "idle", attempts: 0 };
  if (event.type === "start" && state.status === "idle") return { ...state, status: "pending", attempts: state.attempts + 1 };
  if (event.type === "retry" && (state.status === "refused" || state.status === "error")) return { ...state, status: "pending", attempts: state.attempts + 1 };
  if (event.type === "refuse" && state.status === "pending") return { ...state, status: "refused" };
  if (event.type === "fail" && state.status === "pending") return { ...state, status: "error" };
  return state;
}