# Roadmap
- [x] Écran /paiement-test ajouté depuis Tarifs : Wave/CinetPay, attente/refus/erreur/reprise, montant fictif, mémoire seule et exclusion du référencement. 157 tests ciblés et parcours navigateur 390×844, 507×489, 1440×1000 réussis ; aucun appel fournisseur ni paiement. Rapport docs/payment-demo-screen-2026-12-07.md.
- [ ] Paiements Wave réels demandés et confirmés : attendre les prestations/montants autorisés, puis préparer commandes durables et rapprochement sécurisé avant ouverture aux clients. Aucune offre proposée n’est validée implicitement ; aucune transaction réelle dans le travail de simulation.
- [x] Contrôle mobile paiements : Tarifs mensuel/annuel/retour et accès Diagnostic vérifiés à 390×844 et 507×489, zéro appel fournisseur ; 138 tests simulés réussis. Aucun écran fournisseur actif : parcours mobile de paiement non testable/non revendiqué. Rapport docs/payment-mobile-check-2026-12-07.md ; aucun paiement ni publication.
- [x] Erreurs/reprises par fournisseur : 15 tests simulés ajoutés (HTTP 401/429/503, Wave checkout expiré/annulé et enveloppe invalide, CinetPay code non-00/données absentes/timeout simulé, JSON invalide). Reprise explicite, sans relance automatique ni création de paiement ; 138 tests ciblés réussis, aucun appel réel ni modification de production.
- [x] Parcours Wave/CinetPay simulés complétés : attente → confirmation, refus répété, reprise explicite après erreur réseau et confirmations répétées ; 8 nouveaux tests, 123 tests ciblés réussis. Toutes les requêtes interceptées, seules les lectures de statut sont autorisées par les assertions ; aucune création de paiement, activation, donnée modifiée ou publication.
- [x] Wave Business vérifié sans activation : recherche GET sur référence fictive → HTTP 200, résultat vide ; 21 tests Wave simulés et 115 tests ciblés réussis. Aucun paiement créé, fonds encaissé ni droit activé. Aucun parcours de paiement réel revendiqué ; rapport docs/wave-test-verification-2026-12-07.md.
- [x] Préparation CinetPay finalisée en tests simulés : 15 essais de transport + 3 de confirmation + 76 de tarifs réussis ; vérification seule, absence d’identifiants, états acceptés/en attente/refusés, erreurs, délai réseau borné. Aucun appel réel, paiement, encaissement ni activation. Essai connecté bloqué par les identifiants et l’environnement de test à confirmer ; détails docs/cinetpay-test-preparation-2026-12-07.md.
- [x] 16 avertissements corrigés et clôturés individuellement, plus trois variantes sur les mêmes accès agents ; 224 tests, tests base annulés et retrait réel d’accès réussi. Rapport docs/security-remediation-2026-12-07.md ; aucune publication ni changement des règles métier/données réelles.
- [ ] Paiements préparés sans activation (choix confirmé) : Wave Business connecté et lecture vérifiée ; formulaire CinetPay non complété. Contrôles serveur de confirmation préparés ; activation bloquée par identifiants CinetPay, validation future des offres et flux durable de commande/notifications. Aucun encaissement ni droit d’abonnement.
- [x] Lot prioritaire d’audit du 7 décembre : parcours diagnostic réparé, ouverture/relecture fictive, 42 contrôles publics 390/768/1440, traductions sans erreurs de chargement, coffre corrigé, SEO et promesses publiques clarifiés ; 214 tests réussis. Rapport docs/audit-edfe-2026-12-07.md ; aucune publication, migration, activation payante ni modification de droits.
- [x] Audit approfondi sécurité terminé : 18 signalements (2 erreurs, 16 avertissements) ; synthèse docs/security-scan-2026-12-07.md. Deux erreurs corrigées ensuite sur autorisation ; avertissements restants documentés.
- [x] Deux alertes critiques d’attribution de rôles : vérification de l’adresse et de l’identité fournisseur avant invitation et premier admin ; chemins comptes existants/changement de rôle également protégés. Cinq assertions réelles en base réussies ; fixtures intégralement annulées, rôles existants préservés.
- [x] Améliorations prioritaires du document : six entrées de démarches reliées aux fonctions disponibles (attestation via échange équipe), assistance DJELI + WhatsApp, titre précédent, tarifs inchangés ; 214 tests et contrôles 390/768/1440 réussis. Suites et limites dans docs/improvements-2026-12-07.md.
- [x] DJELI IA à côté de WhatsApp : accès accueil/barre mobile, dialogue adapté aux téléphones (dont 507×489), réponse IA réelle avec compte fictif, erreur simulée et question conservée/modifiable ; aucune publication ni messagerie WhatsApp automatique.
- [ ] Suites du document : objectifs 2,5 s/99,9 %, restauration et export VPS nécessitent mesure et procédure d’exploitation ; paiements/synchro/WhatsApp nécessitent prestataire ou accès externe ; validation réglementaire nécessite spécialistes locaux. Aucun de ces objectifs n’est revendiqué comme atteint.
- [x] Titre d’accueil : ancien titre choisi et rétabli (« Votre déclaration fiscale d’existence, simplifiée et sécurisée ») ; nom E-DFE AFRICA et référencement fiscal conservés.
- [ ] Suites de l’audit : complétude documentaire/RCCM associations et rapprochement identifiant officiel entreprise/passeport — nécessitent validation des règles puis intervention coordonnée côté base ; aucune règle de production modifiée dans ce lot.
- [ ] Connexion WhatsApp Business pour les échanges utilisateurs/équipe : attend la connexion Meta ; réception durable sécurisée, suivi des messages et essais à réaliser après autorisation.
- [x] Tutoriels E-DFE de LEGALIS AFRICA : trois vidéos narrées en français, sous-titres et guides Word FR/EN/PT/ES/AR ; page publique /tutoriels, lecture et téléchargements contrôlés sur ordinateur et mobiles. Mise en ligne de cette page après publication.
- [x] Domaine dfe.legalisafrica1.com : DNS et propriété confirmés par Lovable ; accueil HTTPS public contrôlé (200), domaine principal et visibilité publique confirmés.
- [x] Google Search Console : code Google et sitemap de 61 pages publiques contrôlés en ligne ; propriété vérifiée et ajoutée, présence confirmée par une nouvelle liste Google, sitemap transmis avec succès. Les rapports et l’indexation restent soumis au traitement de Google.
- [x] Diagnostic depuis une page pays multilingue : choix explicite avant les questions ; parcours Cameroun → anglais → RCCM vérifié sur mobile et ordinateur, sans erreur ; conservation des réponses et historique vérifiés parmi 37 tests réussis.
- [x] Partenaires mis à jour, FISCALIS 360 retiré
- [x] Liste de pièces par pays et forme d’entreprise
- [x] Lecture automatique des pièces (images ; PDF lus par l’équipe)
- [x] Calendrier fiscal par pays après immatriculation
- [ ] Paiement en ligne — paiements intégrés indisponibles pour une société ivoirienne ; attend le choix d’un prestataire local (CinetPay, Wave…) et sa clé
- [x] Signature simple intégrée du mandat client (avant dépôt)
- [x] E-mails client et équipe à chaque dépôt de pièce/dossier, demande de complément et délivrance — sankofaone.com actif ; actions vérifiées dans les écrans, aperçu prêt et 22 tests réussis. Aucun événement de livraison visible lors des essais ; réception réelle non confirmée, publication nécessaire pour activer les nouveaux envois sur le site public.
- [ ] Synchro SANKOFA ONE — attend la clé d’accès
- [x] V3.0 : DJELI, modifications fiscales, coffre-fort + passeport, plusieurs entreprises
- [ ] V3.0 : autres modules (WhatsApp, Government Connect, KYB, partenaires, API B2B, abonnements…) — à prioriser avec le client
- [x] Nouvelle grille du 7 décembre sur Tarifs : actes, abonnements mois/an, packs, partenaires, API et institutions ; 76 tests de prix réussis, mobile/ordinateur contrôlés ; propositions uniquement, ni paiement ni droits d’abonnement activés.
- [x] Accueil + pages pays : photo document fiscal
- [x] Formulaires officiels CI (DGI) + remplissage auto
- [ ] Formulaires des autres pays : CM, SC, BW et MU (personnes physiques uniquement) remplis auto ; SN BJ TG ML BF NE MA en liens officiels ; extension restante bloquée jusqu’à obtention de PDF officiels accessibles et vérifiables (Namibie : téléchargements refusés, HTTP 403 ; Lesotho : le lien « Business Taxpayer Registration Form » du site RSL renvoie une déclaration d’impôt, et le formulaire individuel exclut les entrepreneurs ; Malawi : seul un formulaire de mise à jour KYC est publié ; Eswatini : immatriculation en ligne, le seul PDF trouvé est une demande d’accès e-Tax hébergée hors du site officiel).
- [x] Seychelles : deux formulaires SRC-RC23 officiels vérifiés, PDF contrôlés et téléchargement testé dans un dossier connecté.
- [x] Nouvelle vérification : formulaire TAN mauricien ajouté pour les personnes physiques, source MRA et six placements contrôlés ; enregistrement, relecture et téléchargement testés dans un dossier connecté.
- [x] Botswana : BURS 1 (sociétés) et BURS 1A (personnes physiques), révision 2018 publiée au catalogue officiel ; placements contrôlés sur les deux premières pages, enregistrement et téléchargement vérifiés dans deux dossiers connectés.

- [x] Espace « administration fiscale » par pays (guichet /administration)
- [x] Parcours DFE CI testé de bout en bout (barre de progression corrigée)
- [x] Police classique (Source Serif 4) pour logo et titres
- [x] Tableau E-DFE retiré de l’accueil

- [x] Accueil DGI CI + 29 autres accueils pays : palettes inspirées des sites fiscaux vérifiés (sans emblèmes officiels).
- [ ] Couleurs des 24 autres administrations — attend des chartes officielles publiées ou une confirmation documentée des administrations ; les sites accessibles ne suffisent pas à valider les codes couleur.
- [x] Revérifier les 24 pays ; aucune nouvelle palette appliquée sans charte graphique validable (constats dans `docs/tax-branding-review.md`).
- [x] Sélecteur pays : drapeaux en images pour les 54 pays.

- [x] Photo sous l’accueil : homme souriant tenant son document fiscal, déjà présente et conservée sur tous les accueils.

- [x] Sélection pays : appliquer automatiquement sa langue officielle, même après un choix manuel précédent.
- [x] Pays multilingues : choix explicite parmi les langues disponibles, correction du repli de Madagascar ; 32 tests réussis et sélection vérifiée sur mobile/ordinateur.
- [x] Préciser les automatisations actives et les limites : contrôle humain, preuve officielle, configurations de paiement/e-mails/SANKOFA encore attendues.

- [x] Mention Edit with Lovable masquée par le réglage de publication ; icône E-DFE remplace l’icône Lovable.
- [ ] Accès mobile installable et hors connexion : manifeste, icônes, contrôles et service worker préparés ; 30 tests de protections réussis et aucune inscription dans l’aperçu. Attend publication pour vérifier le sw.js généré et la consultation réelle hors connexion ; dossiers privés exclus.
- [ ] Google Play + App Store — souhait confirmé ; publication bloquée par la nécessité d’un projet mobile distinct, des comptes éditeur et de la validation des stores (ce projet reste une application web).
- [x] WhatsApp : lien Business et partage des tutoriels depuis la bande d’accès mobile ; aucune messagerie automatisée ni intégration de dossier WhatsApp annoncée.
- [ ] USSD — aucun contrat opérateur selon le propriétaire ; attend un prestataire, un code attribué et un accès technique, aucune session téléphonique simulée.

- [x] CI : sources Service Public/eRegulations lues ; localisation privée enregistrée par RPC propriétaire, coordonnées manuelles/GPS, carte Google à ouverture volontaire, fiche et courrier non officiels, pièce et consultation équipe/agent. Enregistrement/relecture/téléchargement et lecture équipe testés ; deux pages PDF contrôlées, données d’essai supprimées. Ni plan cadastral officiel ni transmission automatique inventés.
- [ ] Carte Google et mode hors connexion : vérification réelle sur le domaine autorisé après publication ; rendu Google non testable dans le sandbox, sw.js de production non disponible dans l’aperçu.

- [x] Charte de pays conservée sur tarifs, tutoriels, services, parcours, diagnostic et dossiers client/équipe ; guichet selon le pays de l’agent. Vérifié CI/GH/AO et repli neutre DZ, 14 tests réussis. Aucune nouvelle palette non vérifiée.
