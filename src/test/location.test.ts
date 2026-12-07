import { describe, expect, it } from "vitest";
import { locationError, readLocation, validCoordinates, type LocationDraft } from "@/lib/location";
import { findCountry } from "@/lib/countries";
import { requiredDocuments } from "@/lib/requirements";
const draft: LocationDraft = {address: "Grand-Bassam, Mockeyville", latitude:5.2, longitude:-3.7, source:"manual", landmarks:"", lot:"35", block:"100", section:"", taxOffice:"", requestStatus:"PREPARING", requestReference:"", confirmed:true};
describe("localisation preparation", () => {
  it("requires the activity address", () => expect(locationError({...draft,address:""})).not.toBeNull());
  it("requires explicit confirmation of the business location", () => expect(locationError({...draft,confirmed:false})).not.toBeNull());
  it("refuses invalid latitude", () => expect(validCoordinates(91,-3.7)).toBe(false));
  it("refuses invalid longitude", () => expect(validCoordinates(5.2,181)).toBe(false));
  it("refuses nonfinite coordinates", () => expect(validCoordinates(NaN,-3.7)).toBe(false));
  it("preserves saved client-declared coordinates", () => expect(readLocation(draft)).toEqual(draft));
  it("does not turn received into an official approval", () => expect(readLocation({...draft,requestStatus:"RECEIVED"})?.requestStatus).toBe("RECEIVED"));
  it("adds a localization document to CI registrations", () => { const country=findCountry("ci"); if (!country) throw new Error("missing ci"); expect(requiredDocuments(country,"SARL").some((d)=>d.key==="localization_plan")).toBe(true); });
  it("does not impose the CI localization document on Ghana", () => { const country=findCountry("gh"); if (!country) throw new Error("missing gh"); expect(requiredDocuments(country,"SARL").some((d)=>d.key==="localization_plan")).toBe(false); });
});