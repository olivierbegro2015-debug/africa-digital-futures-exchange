// Client journey per country pack. Delays are indicative; internal (LEGALIS AFRICA) delays are kept apart from administration delays.
export type Actor = "client" | "auto" | "team" | "admin";
export type JourneyStep = { title: string; detail: string; actor: Actor; delay: string; delayOf: "interne" | "administration" | "client" };

export const actorLabel: Record<Actor, string> = {
  client: "Action du client",
  auto: "Automatique",
  team: "Manuel — équipe LEGALIS AFRICA",
  admin: "Administration",
};

const journeys: Record<string, JourneyStep[]> = {
  ci: [
    { title: "Diagnostic gratuit", detail: "Quelques questions sur votre situation. Si vous avez déjà un NCC, nous proposons une mise à jour ou une récupération, jamais une demande en double. Le canal officiel gratuit est toujours indiqué.", actor: "client", delay: "5 minutes", delayOf: "client" },
    { title: "Création du compte", detail: "Inscription par e-mail, Google ou Lovable, puis confirmation de l’e-mail. Votre diagnostic devient un dossier.", actor: "client", delay: "2 minutes", delayOf: "client" },
    { title: "Forme de l’entreprise et liste des pièces", detail: "Vous choisissez la forme (entreprise individuelle, SARL, SAS, SA, GIE, association) ; la liste des pièces exigées s’affiche aussitôt.", actor: "auto", delay: "Immédiat", delayOf: "interne" },
    { title: "Dépôt des pièces", detail: "Pièce d’identité du dirigeant, justificatif du siège, extrait RCCM, statuts… Les photos sont lues automatiquement pour repérer une pièce floue ou incohérente.", actor: "client", delay: "Selon vos documents", delayOf: "client" },
    { title: "Attribution et contrôle des pièces", detail: "Le dossier est attribué automatiquement à un conseiller, qui accepte ou refuse chaque pièce avec un motif. Une pièce refusée vous est signalée pour la redéposer.", actor: "team", delay: "1 à 2 jours ouvrés", delayOf: "interne" },
    { title: "Accord et signature en ligne", detail: "Vous vérifiez le dossier, puis signez à l’écran le mandat qui autorise LEGALIS AFRICA à déposer en votre nom auprès de la DGI.", actor: "client", delay: "5 minutes", delayOf: "client" },
    { title: "Dépôt auprès de la DGI", detail: "Notre équipe dépose le dossier auprès de la Direction générale des impôts et enregistre l’accusé de réception.", actor: "team", delay: "1 jour ouvré", delayOf: "interne" },
    { title: "Instruction par la DGI", detail: "L’administration examine la demande. Nous suivons le dossier et vous informons dans votre espace.", actor: "admin", delay: "Variable, souvent quelques jours ouvrés", delayOf: "administration" },
    { title: "Décision officielle et remise", detail: "Le statut « Approuvé officiellement » n’apparaît que sur preuve de la DGI. Le document dû vous est ensuite remis, sans condition d’abonnement.", actor: "team", delay: "1 jour ouvré après la décision", delayOf: "interne" },
    { title: "Calendrier fiscal", detail: "Après l’immatriculation, vos échéances (TVA mensuelle le 15, états financiers annuels au 30 avril) s’affichent dans votre dossier.", actor: "auto", delay: "Immédiat", delayOf: "interne" },
  ],
};

export const journeyFor = (code: string) => journeys[code.toLowerCase()] ?? null;
