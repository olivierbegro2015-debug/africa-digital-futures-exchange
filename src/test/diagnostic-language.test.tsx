import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const search = vi.hoisted(() => ({ pays: "cm" }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options, useSearch: () => search }),
  useNavigate: () => vi.fn(),
  Link: () => null,
}));
vi.mock("@/components/site-chrome", () => ({ PageIntro: () => null }));
vi.mock("@/lib/cases", () => ({ PENDING_KEY: "test.pending" }));
vi.mock("@/lib/dom-translate", () => ({ withUiTranslation: (component: ComponentType) => component }));
import { Route } from "@/routes/diagnostic";

const Diagnostic = Route.options.component as ComponentType;

describe("Diagnostic language from a country page", () => {
  beforeEach(() => { window.localStorage.clear(); search.pays = "cm"; });
  afterEach(cleanup);

  it("requires an explicit choice for Cameroon even after an earlier English choice", () => {
    window.localStorage.setItem("edfe.lang", "en");
    render(<Diagnostic />);
    expect(screen.getByRole("button", { name: "Français" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "English" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Oui" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(window.localStorage.getItem("edfe.lang")).toBe("en");
    expect(screen.getByRole("button", { name: "Oui" })).toBeTruthy();
    expect(screen.queryByText("Question précédente")).toBeNull();
  });

  it("keeps answers when the language changes and does not insert a country answer into history", () => {
    render(<Diagnostic />);
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    fireEvent.click(screen.getByRole("button", { name: "Non" }));
    window.localStorage.setItem("edfe.lang", "fr");
    fireEvent.click(screen.getByRole("button", { name: "Oui" }));
    expect(screen.getByRole("heading").textContent).toBe("Disposez-vous d’un numéro RCCM ?");
    fireEvent.click(screen.getByRole("button", { name: "Question précédente" }));
    expect(screen.getByRole("heading").textContent).toContain("déjà constituée");
  });

  it("automatically applies English for Ghana without a language gate", () => {
    search.pays = "gh";
    window.localStorage.setItem("edfe.lang", "fr");
    render(<Diagnostic />);
    expect(window.localStorage.getItem("edfe.lang")).toBe("en");
    expect(screen.queryByRole("group", { name: "Choisir la langue" })).toBeNull();
    expect(screen.getByRole("button", { name: "Oui" })).toBeTruthy();
  });
});