import { describe, expect, it } from "vitest";
import { countries, findCountry } from "@/lib/countries";

describe("country packs", () => {
  it("covers all 54 African countries once", () => {
    expect(new Set(countries.map((c) => c.code)).size).toBe(54);
  });
  it("names each country's service after its local DFE equivalent", () => {
    expect(findCountry("ci")?.brand).toBe("E-DFE");
    expect(findCountry("bj")?.brand).toBe("E-IFU");
    expect(findCountry("ke")?.brand).toBe("E-KRA-PIN");
  });
  it("only Côte d'Ivoire is validated in the pilot", () => {
    expect(countries.filter((c) => c.validated).map((c) => c.code)).toEqual(["ci"]);
  });
});
