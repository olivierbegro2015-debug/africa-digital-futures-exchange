import { describe, expect, it } from "vitest";
import { taxThemeForPath } from "@/lib/tax-branding";
describe("consistent country themes", () => {
  it.each(["/pays/ci", "/tarifs", "/tutoriels", "/diagnostic", "/dossiers/example", "/parcours"])("CI palette on %s", (path) => expect(taxThemeForPath(path,"ci")).toBe("ci"));
  it.each(["/pays/gh", "/tarifs", "/tutoriels", "/diagnostic", "/dossiers/example"])("Ghana palette on %s", (path) => expect(taxThemeForPath(path,"gh")).toBe("gh"));
  it("country route wins over previous selection", () => expect(taxThemeForPath("/pays/ao","ci")).toBe("ao"));
  it("does not invent a palette for an unverified country", () => expect(taxThemeForPath("/tarifs","dz")).toBe("default"));
  it("main homepage keeps the CI palette", () => expect(taxThemeForPath("/","gh")).toBe("ci"));
});