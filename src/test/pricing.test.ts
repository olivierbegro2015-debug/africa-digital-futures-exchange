import { describe, expect, it } from "vitest";
import { actGroups, subscriptionPlans, packs, partnerPlans, whiteLabelPlan, apiServices, apiPlans, institutionPlans } from "@/lib/pricing";

describe("owner-supplied proposed prices", () => {
  it.each([[0,10000],[1,15000],[2,20000],[3,20000]])('paid act %i starts at the exact owner amount %i FCFA', (index, amount) => {
    expect(actGroups.flatMap(g => g.items).filter(p => p.price > 0)[index]?.price).toBe(amount);
  });
  it('increments every paid act after the fourth by 15000 FCFA in page order', () => {
    const paid = actGroups.flatMap(g => g.items).filter(p => p.price > 0);
    expect(paid).toHaveLength(33);
    for (let index=4; index<paid.length; index++) expect(paid[index]?.price).toBe((paid[index-1]?.price ?? 0)+15000);
    expect(paid[32]?.price).toBe(455000);
  });
  it("tender documentary preparation costs 455000 FCFA", () => {
    expect(actGroups.flatMap((group) => group.items).find((row) => row.name === "Constitution du volet fiscal d'un appel d'offres")?.price).toBe(455000);
  });
  it.each([{"name": "Création d'un compte E-DFE", "price": 0}, {"name": "Diagnostic fiscal initial", "price": 0}, {"name": "Simulation du régime fiscal", "price": 0}, {"name": "Orientation vers le centre des impôts", "price": 0}, {"name": "Préparation numérique de DFE — acteur du secteur informel", "price": 10000}, {"name": "Préparation numérique de DFE — entrepreneur individuel", "price": 15000}, {"name": "Préparation numérique de DFE — société", "price": 20000}, {"name": "Préparation de DFE — association ou coopérative", "price": 20000}, {"name": "Préparation de DFE — succursale étrangère", "price": 35000}, {"name": "Accompagnement complet — personne physique", "price": 50000}, {"name": "Accompagnement complet — personne morale", "price": 65000}, {"name": "Accompagnement d'un dossier complexe", "price": 80000}, {"name": "Modification de l'adresse fiscale", "price": 95000}, {"name": "Modification du numéro de téléphone", "price": 110000}, {"name": "Modification de l'adresse électronique", "price": 125000}, {"name": "Modification de l'activité principale", "price": 140000}, {"name": "Modification du représentant légal", "price": 155000}, {"name": "Modification de la dénomination sociale", "price": 170000}, {"name": "Modification de la forme juridique", "price": 185000}, {"name": "Transfert de centre des impôts", "price": 200000}, {"name": "Déclaration d'un nouvel établissement", "price": 215000}, {"name": "Modifications multiples dans un même dossier", "price": 230000}, {"name": "Déclaration de suspension d'activité", "price": 245000}, {"name": "Déclaration de reprise d'activité", "price": 260000}, {"name": "Déclaration de cessation définitive", "price": 275000}, {"name": "Demande de duplicata de DFE", "price": 290000}, {"name": "Demande d'attestation de DFE", "price": 305000}, {"name": "Demande d'attestation de régularité fiscale", "price": 320000}, {"name": "Demande d'attestation de situation fiscale", "price": 335000}, {"name": "Assistance à la récupération du NCC", "price": 350000}, {"name": "Constitution d'un dossier documentaire fiscal", "price": 365000}, {"name": "Contrôle de cohérence des documents fiscaux", "price": 380000}, {"name": "Préparation d'un mandat fiscal", "price": 395000}, {"name": "Assistance à l'inscription e-Impôts", "price": 410000}, {"name": "Assistance à l'inscription FNE", "price": 425000}, {"name": "Constitution du volet fiscal d'un dossier bancaire", "price": 440000}])("actGroups — $name", (expected) => {
    expect(actGroups.flatMap((group) => group.items).find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it.each([{"name": "FREE", "monthly": 0, "annual": 0, "discount": 0, "storage": "20 Mo", "documents": 0}, {"name": "INCLUSION", "monthly": 500, "annual": 5000, "discount": 10, "storage": "100 Mo", "documents": 0}, {"name": "ESSENTIAL", "monthly": 1500, "annual": 15000, "discount": 15, "storage": "500 Mo", "documents": 2}, {"name": "BUSINESS", "monthly": 5000, "annual": 50000, "discount": 25, "storage": "5 Go", "documents": 6}, {"name": "CORPORATE", "monthly": 15000, "annual": 150000, "discount": 30, "storage": "20 Go", "documents": 12}])("subscriptionPlans — $name", (expected) => {
    expect(subscriptionPlans.find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it.each([{"name": "PACK INFORMEL", "price": 2500}, {"name": "PACK ENTREPRENEUR", "price": 7500}, {"name": "PACK SOCIÉTÉ", "price": 15000}, {"name": "PACK BANKABILITY", "price": 10000}, {"name": "PACK APPELS D’OFFRES", "price": 15000}, {"name": "PACK RÉGULARISATION", "price": 25000}])("packs — $name", (expected) => {
    expect(packs.find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it.each([{"name": "Partner Starter", "monthly": 15000, "annual": 150000, "companies": 25, "users": 2, "storage": "5 Go", "discount": 10}, {"name": "Partner Pro", "monthly": 35000, "annual": 350000, "companies": 100, "users": 5, "storage": "20 Go", "discount": 20}, {"name": "Partner Premium", "monthly": 75000, "annual": 750000, "companies": 300, "users": 10, "storage": "50 Go", "discount": 30}, {"name": "Partner Network", "monthly": 150000, "annual": 1500000, "companies": 1000, "users": 25, "storage": "100 Go", "discount": 40}])("partnerPlans — $name", (expected) => {
    expect(partnerPlans.find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it.each([{"name": "Vérification de complétude d'un profil fiscal", "price": 100}, {"name": "Consultation autorisée d'un passeport fiscal", "price": 100}, {"name": "Extraction OCR d'une page", "price": 50}, {"name": "Contrôle de cohérence documentaire", "price": 250}, {"name": "Diagnostic fiscal automatisé", "price": 250}, {"name": "Génération d'un formulaire préparatoire", "price": 250}, {"name": "Constitution automatisée d'un dossier DFE", "price": 500}, {"name": "Constitution d'un dossier KYB documentaire", "price": 1000}, {"name": "Génération d'un rapport fiscal documentaire", "price": 500}])("apiServices — $name", (expected) => {
    expect(apiServices.find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it.each([{"name": "API Starter", "monthly": 25000, "credits": 25000}, {"name": "API Business", "monthly": 100000, "credits": 115000}, {"name": "API Enterprise", "monthly": 250000, "credits": 300000}, {"name": "API Institution", "monthly": 500000, "credits": 650000}])("apiPlans — $name", (expected) => {
    expect(apiPlans.find((row) => row.name === expected.name)).toMatchObject(expected);
  });
  it("annual subscriptions cost ten monthly payments", () => {
    for (const plan of [...subscriptionPlans, ...partnerPlans, whiteLabelPlan]) expect(plan.annual).toBe(plan.monthly * 10);
  });
  it("white label costs 300000 monthly and 3000000 yearly", () => { expect(whiteLabelPlan).toMatchObject({monthly: 300000, annual: 3000000}); });
  it.each([{"beneficiaries": 1000, "unitPrice": 2000, "total": 2000000}, {"beneficiaries": 5000, "unitPrice": 1750, "total": 8750000}, {"beneficiaries": 10000, "unitPrice": 1500, "total": 15000000}, {"beneficiaries": 50000, "unitPrice": 1250, "total": 62500000}, {"beneficiaries": 100000, "unitPrice": 1000, "total": 100000000}, {"beneficiaries": 500000, "unitPrice": 750, "total": 375000000}, {"beneficiaries": 1000000, "unitPrice": 500, "total": 500000000}])("institutional volume $beneficiaries", (expected) => {
    expect(institutionPlans.find((row) => row.beneficiaries === expected.beneficiaries)).toEqual(expected);
    expect(expected.beneficiaries * expected.unitPrice).toBe(expected.total);
  });
  it("Business includes three users", () => { expect(subscriptionPlans.find((p) => p.name === "BUSINESS")?.users).toBe(3); });
  it("Corporate includes ten users and five entities", () => { expect(subscriptionPlans.find((p) => p.name === "CORPORATE")).toMatchObject({users: 10, entities: 5}); });
});
