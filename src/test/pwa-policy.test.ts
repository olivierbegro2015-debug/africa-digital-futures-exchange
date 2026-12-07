import { describe, expect, it } from "vitest";
import { isPublicOfflinePath, shouldRegisterAppWorker } from "@/lib/pwa-policy";

describe("private data is excluded from offline page caching", () => {
  it.each(["/espace", "/dossiers/123", "/coffre", "/entreprises", "/back-office", "/administration", "/auth", "/reset-password", "/passeport/secret", "/api/public/test"])("does not cache %s", (path) => expect(isPublicOfflinePath(path)).toBe(false));
  it.each(["/", "/tarifs", "/tutoriels", "/pays", "/pays/ci", "/parcours", "/services"])("allows the public page %s", (path) => expect(isPublicOfflinePath(path)).toBe(true));
  it("never caches a page carrying query parameters", () => expect(isPublicOfflinePath("/", "?token=private")).toBe(false));
});
describe("service worker preview guards", () => {
  const published = { production: true, framed: false, hostname: "dfe.legalisafrica1.com", search: "" };
  it("allows the published custom domain", () => expect(shouldRegisterAppWorker(published)).toBe(true));
  it("refuses the dev server", () => expect(shouldRegisterAppWorker({ ...published, production: false })).toBe(false));
  it("refuses iframe previews", () => expect(shouldRegisterAppWorker({ ...published, framed: true })).toBe(false));
  it("supports sw=off", () => expect(shouldRegisterAppWorker({ ...published, search: "?sw=off" })).toBe(false));
  it.each(["id-preview--project.lovable.app", "preview-2--project.lovable.app", "project--project-dev.lovable.app", "abc.lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev", "abc.beta.lovable.dev"])("refuses %s", (hostname) => expect(shouldRegisterAppWorker({ ...published, hostname })).toBe(false));
  it("does not reject preview-looking labels on unrelated custom domains", () => expect(shouldRegisterAppWorker({ ...published, hostname: "preview-v2--shop.example.com" })).toBe(true));
});