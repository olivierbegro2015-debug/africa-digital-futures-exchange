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
    { title: "Accord et signature en ligne", detail: "Vous vérifiez le dossier, puis signez à l’écran le mandat qui autorise LEGALIS AFRICA à déposer en votre nom au centre des impôts.", actor: "client", delay: "5 minutes", delayOf: "client" },
    { title: "Préalable : immatriculation au RCCM", detail: "La DFE se demande après l’immatriculation au registre du commerce (RCCM), obtenue au guichet unique du CEPICI ou au tribunal de commerce. Si votre entreprise n’a pas encore de RCCM, cette étape passe en premier.", actor: "admin", delay: "Selon le guichet RCCM", delayOf: "administration" },
    { title: "Préparation de la localisation du lieu d’activité", detail: "Renseignez l’adresse, les coordonnées GPS et les références de lot/îlot si connues. E-DFE prépare une fiche déclarative et un projet de courrier au cadastre. Une carte n’est pas un plan cadastral officiel : le centre confirme la pièce nécessaire (plan de section, fiche signalétique ou localisation sur place).", actor: "client", delay: "Selon les informations disponibles", delayOf: "client" },
    { title: "Demande de localisation et contrôle du document", detail: "Lorsque le centre le demande, le courrier est déposé au service compétent. Le document reçu est importé et contrôlé par l’équipe. Service Public indique trois jours pour le plan de section et un jour pour la fiche signalétique ; ces indications ne garantissent ni le délai DFE ni l’applicabilité à chaque dossier.", actor: "admin", delay: "Selon le document demandé, à confirmer", delayOf: "administration" },
    { title: "Dépôt au centre des impôts", detail: "Notre équipe prépare le formulaire officiel DGI, le justificatif du siège, les statuts et le RCCM, ainsi que la pièce de localisation demandée par le centre. Le dépôt et les éventuels frais officiels sont confirmés auprès du service compétent, distinctement des honoraires privés ; aucun montant administratif n’est garanti par E-DFE.", actor: "team", delay: "1 jour ouvré indicatif après dossier complet", delayOf: "interne" },
    { title: "Instruction par le centre des impôts", detail: "Le centre des impôts enregistre l’entreprise au fichier des contribuables et lui attribue son numéro de compte contribuable (NCC).", actor: "admin", delay: "Une demi-journée à 1 jour ouvré (indicatif)", delayOf: "administration" },
    { title: "Retrait de la DFE et remise", detail: "Nous retirons l’attestation de DFE au centre des impôts. Le statut « Approuvé officiellement » n’apparaît que sur cette preuve, puis le document est déposé dans votre coffre-fort, sans condition d’abonnement.", actor: "team", delay: "1 jour ouvré après la décision", delayOf: "interne" },
    { title: "Adhésion à e-impôts", detail: "Avec votre NCC, vous pouvez adhérer au portail officiel e-impots.gouv.ci pour télédéclarer et télépayer vos impôts. Nous vous accompagnons si vous le souhaitez.", actor: "client", delay: "Selon validation DGI", delayOf: "administration" },
    { title: "Calendrier fiscal", detail: "Après l’immatriculation, vos échéances (TVA mensuelle le 15, états financiers annuels au 30 avril) s’affichent dans votre dossier.", actor: "auto", delay: "Immédiat", delayOf: "interne" },
  ],
};

export const journeyFor = (code: string) => journeys[code.toLowerCase()] ?? null;
