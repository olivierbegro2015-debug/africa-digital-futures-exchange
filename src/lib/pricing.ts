// Owner catalog: paid acts revised 7 December 2026, 12:44 UTC; other categories unchanged.
// Display only: this catalog does not activate billing, entitlements or public APIs.
export const actGroups = [
  {
    "name": "Identification et immatriculation fiscales",
    "items": [
      {
        "name": "Création d'un compte E-DFE",
        "price": 0
      },
      {
        "name": "Diagnostic fiscal initial",
        "price": 0
      },
      {
        "name": "Simulation du régime fiscal",
        "price": 0
      },
      {
        "name": "Orientation vers le centre des impôts",
        "price": 0
      },
      {
        "name": "Préparation numérique de DFE — acteur du secteur informel",
        "price": 10000
      },
      {
        "name": "Préparation numérique de DFE — entrepreneur individuel",
        "price": 15000
      },
      {
        "name": "Préparation numérique de DFE — société",
        "price": 20000
      },
      {
        "name": "Préparation de DFE — association ou coopérative",
        "price": 20000
      },
      {
        "name": "Préparation de DFE — succursale étrangère",
        "price": 35000
      },
      {
        "name": "Accompagnement complet — personne physique",
        "price": 50000
      },
      {
        "name": "Accompagnement complet — personne morale",
        "price": 65000
      },
      {
        "name": "Accompagnement d'un dossier complexe",
        "price": 80000
      }
    ]
  },
  {
    "name": "Modifications fiscales",
    "items": [
      {
        "name": "Modification de l'adresse fiscale",
        "price": 95000
      },
      {
        "name": "Modification du numéro de téléphone",
        "price": 110000
      },
      {
        "name": "Modification de l'adresse électronique",
        "price": 125000
      },
      {
        "name": "Modification de l'activité principale",
        "price": 140000
      },
      {
        "name": "Modification du représentant légal",
        "price": 155000
      },
      {
        "name": "Modification de la dénomination sociale",
        "price": 170000
      },
      {
        "name": "Modification de la forme juridique",
        "price": 185000
      },
      {
        "name": "Transfert de centre des impôts",
        "price": 200000
      },
      {
        "name": "Déclaration d'un nouvel établissement",
        "price": 215000
      },
      {
        "name": "Modifications multiples dans un même dossier",
        "price": 230000
      },
      {
        "name": "Déclaration de suspension d'activité",
        "price": 245000
      },
      {
        "name": "Déclaration de reprise d'activité",
        "price": 260000
      },
      {
        "name": "Déclaration de cessation définitive",
        "price": 275000
      }
    ]
  },
  {
    "name": "Attestations et documents fiscaux",
    "items": [
      {
        "name": "Demande de duplicata de DFE",
        "price": 290000
      },
      {
        "name": "Demande d'attestation de DFE",
        "price": 305000
      },
      {
        "name": "Demande d'attestation de régularité fiscale",
        "price": 320000
      },
      {
        "name": "Demande d'attestation de situation fiscale",
        "price": 335000
      },
      {
        "name": "Assistance à la récupération du NCC",
        "price": 350000
      },
      {
        "name": "Constitution d'un dossier documentaire fiscal",
        "price": 365000
      },
      {
        "name": "Contrôle de cohérence des documents fiscaux",
        "price": 380000
      },
      {
        "name": "Préparation d'un mandat fiscal",
        "price": 395000
      },
      {
        "name": "Assistance à l'inscription e-Impôts",
        "price": 410000
      },
      {
        "name": "Assistance à l'inscription FNE",
        "price": 425000
      },
      {
        "name": "Constitution du volet fiscal d'un dossier bancaire",
        "price": 440000
      },
      {
        "name": "Constitution du volet fiscal d'un appel d'offres",
        "price": 455000
      }
    ]
  }
];

export const subscriptionPlans = [
  {
    "name": "FREE",
    "monthly": 0,
    "annual": 0,
    "audience": "Tous les contribuables",
    "storage": "20 Mo",
    "discount": 0,
    "documents": 0,
    "features": [
      "Compte personnel et diagnostic fiscal",
      "Simulateur fiscal et passeport basique",
      "Suivi des démarches achetées",
      "Informations fiscales générales"
    ]
  },
  {
    "name": "INCLUSION",
    "monthly": 500,
    "annual": 5000,
    "audience": "Secteur informel",
    "storage": "100 Mo",
    "discount": 10,
    "documents": 0,
    "features": [
      "Toutes les fonctionnalités Free",
      "Passeport fiscal numérique",
      "Alertes fiscales essentielles",
      "Assistance WhatsApp automatisée",
      "Accompagnement numérique à la formalisation"
    ]
  },
  {
    "name": "ESSENTIAL",
    "monthly": 1500,
    "annual": 15000,
    "audience": "Entrepreneurs individuels et TPE",
    "storage": "500 Mo",
    "discount": 15,
    "documents": 2,
    "features": [
      "Toutes les fonctionnalités Inclusion",
      "Passeport fiscal enrichi",
      "Calendrier fiscal personnalisé",
      "DJELI IA avec quota mensuel à définir",
      "Contrôle documentaire automatisé"
    ]
  },
  {
    "name": "BUSINESS",
    "monthly": 5000,
    "annual": 50000,
    "audience": "PME et sociétés",
    "storage": "5 Go",
    "discount": 25,
    "documents": 6,
    "users": 3,
    "features": [
      "Toutes les fonctionnalités Essential",
      "Historique fiscal complet",
      "Fiscal Digital Twin",
      "Dossier fiscal bancaire",
      "Contrôle de conformité documentaire"
    ]
  },
  {
    "name": "CORPORATE",
    "monthly": 15000,
    "annual": 150000,
    "audience": "Grandes entreprises et groupes",
    "storage": "20 Go",
    "discount": 30,
    "documents": 12,
    "users": 10,
    "entities": 5,
    "features": [
      "Toutes les fonctionnalités Business",
      "Gestion multi-établissements",
      "Reporting avancé",
      "Assistance prioritaire"
    ]
  }
];

export const packs = [
  {
    "name": "PACK INFORMEL",
    "price": 2500,
    "description": "Diagnostic, préparation DFE, passeport fiscal et orientation administrative."
  },
  {
    "name": "PACK ENTREPRENEUR",
    "price": 7500,
    "description": "Préparation DFE, coffre-fort annuel Essential et contrôle documentaire initial ; accès Essential limité à trois mois. Périmètre du coffre annuel à confirmer."
  },
  {
    "name": "PACK SOCIÉTÉ",
    "price": 15000,
    "description": "Préparation DFE, contrôle RCCM, passeport fiscal, assistance e-Impôts et FNE."
  },
  {
    "name": "PACK BANKABILITY",
    "price": 10000,
    "description": "Constitution du dossier fiscal et documentaire destiné aux banques."
  },
  {
    "name": "PACK APPELS D’OFFRES",
    "price": 15000,
    "description": "Préparation des demandes d’attestations et contrôle des justificatifs fiscaux."
  },
  {
    "name": "PACK RÉGULARISATION",
    "price": 25000,
    "description": "Diagnostic approfondi et préparation d’un dossier standard de régularisation administrative fiscale."
  }
];

export const partnerPlans = [
  {
    "name": "Partner Starter",
    "monthly": 15000,
    "annual": 150000,
    "companies": 25,
    "users": 2,
    "storage": "5 Go",
    "discount": 10,
    "batch": false,
    "report": "Basique",
    "api": "Non"
  },
  {
    "name": "Partner Pro",
    "monthly": 35000,
    "annual": 350000,
    "companies": 100,
    "users": 5,
    "storage": "20 Go",
    "discount": 20,
    "batch": true,
    "report": "Oui",
    "api": "Limité"
  },
  {
    "name": "Partner Premium",
    "monthly": 75000,
    "annual": 750000,
    "companies": 300,
    "users": 10,
    "storage": "50 Go",
    "discount": 30,
    "batch": true,
    "report": "Avancé",
    "api": "Oui"
  },
  {
    "name": "Partner Network",
    "monthly": 150000,
    "annual": 1500000,
    "companies": 1000,
    "users": 25,
    "storage": "100 Go",
    "discount": 40,
    "batch": true,
    "report": "Avancé",
    "api": "Oui"
  }
];

export const whiteLabelPlan = {
  "name": "Marque blanche",
  "monthly": 300000,
  "annual": 3000000
};

export const apiServices = [
  {
    "name": "Vérification de complétude d'un profil fiscal",
    "price": 100
  },
  {
    "name": "Consultation autorisée d'un passeport fiscal",
    "price": 100
  },
  {
    "name": "Extraction OCR d'une page",
    "price": 50
  },
  {
    "name": "Contrôle de cohérence documentaire",
    "price": 250
  },
  {
    "name": "Diagnostic fiscal automatisé",
    "price": 250
  },
  {
    "name": "Génération d'un formulaire préparatoire",
    "price": 250
  },
  {
    "name": "Constitution automatisée d'un dossier DFE",
    "price": 500
  },
  {
    "name": "Constitution d'un dossier KYB documentaire",
    "price": 1000
  },
  {
    "name": "Génération d'un rapport fiscal documentaire",
    "price": 500
  }
];

export const apiPlans = [
  {
    "name": "API Starter",
    "monthly": 25000,
    "credits": 25000
  },
  {
    "name": "API Business",
    "monthly": 100000,
    "credits": 115000
  },
  {
    "name": "API Enterprise",
    "monthly": 250000,
    "credits": 300000
  },
  {
    "name": "API Institution",
    "monthly": 500000,
    "credits": 650000
  }
];

export const institutionPlans = [
  {
    "beneficiaries": 1000,
    "unitPrice": 2000,
    "total": 2000000
  },
  {
    "beneficiaries": 5000,
    "unitPrice": 1750,
    "total": 8750000
  },
  {
    "beneficiaries": 10000,
    "unitPrice": 1500,
    "total": 15000000
  },
  {
    "beneficiaries": 50000,
    "unitPrice": 1250,
    "total": 62500000
  },
  {
    "beneficiaries": 100000,
    "unitPrice": 1000,
    "total": 100000000
  },
  {
    "beneficiaries": 500000,
    "unitPrice": 750,
    "total": 375000000
  },
  {
    "beneficiaries": 1000000,
    "unitPrice": 500,
    "total": 500000000
  }
];

export function formatFcfa(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}
