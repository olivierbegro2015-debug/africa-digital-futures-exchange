# E-DFE — Bilan des améliorations du 7 décembre 2026

## Résultat et limites

Les corrections sont dans l’environnement de travail ; l’aperçu distant attend l’enregistrement final et sa compilation. Le site public reste sur sa dernière version publiée. Aucune publication automatique, aucun encaissement, aucune modification de rôle d’un compte réel ni remplacement de logo image. Les noms officiels et les documents administratifs restent distincts des libellés d’identité abrégés.

La sécurité ne peut pas être déclarée parfaite et tous les objectifs du document ne sont pas atteints. Les essais de transport Wave/CinetPay sont simulés. Les connexions externes, les validations réglementaires et la recette sur le domaine publié restent des dépendances explicites.

## Identité et présentation

- Le projet Lovable a été réellement renommé **E-DFE**, sans modification d’URL.
- Nom E-DFE agrandi : 72 px sur mobile et 128 px sur grand écran dans l’accueil ; 36/48 px dans l’en-tête. Police classique Source Serif 4 conservée.
- Titre demandé : **« Ta déclaration fiscale d’existence, simplifiée et sécurisée »**.
- Après clic sur E-DFE, la page `/pays/ci` affiche **CI** dans ses libellés d’identité et dans l’en-tête/sélection courante. Le nom complet demeure dans les références administratives et le référencement.
- Métadonnées de partage de l’accueil liées à la photo réellement affichée.
- Aucun pays non validé n’est annoncé comme opérationnel ; les couleurs existantes restent inchangées.

## Tarifs confirmés

Les 33 actes payants sont révisés dans l’ordre de la page Tarifs : **10 000 / 15 000 / 20 000 / 20 000 FCFA**, puis progression cumulative de **15 000 FCFA**, jusqu’à **455 000 FCFA** pour le dernier acte.

Les actes gratuits restent gratuits. Abonnements, packs, partenaires, API et programmes institutionnels restent à leurs montants précédents : la clarification portait sur les actes payants. L’annuel demeure égal à dix mensualités. Les frais officiels ne sont pas augmentés par cette instruction.

La description de référencement et les offres de commande lisent le même catalogue. Une nouvelle commande fictive à 10 000 FCFA a été enregistrée puis relue ; les anciennes commandes fictives à 2 000 FCFA n’ont pas été réécrites. Toutes ces données d’essai ont été supprimées.

## Wave Business

Ajout de `/paiements` pour le client et `/back-office/paiements` pour l’administrateur :

1. Demande d’offre avec montant calculé côté serveur et propriétaire issu du compte authentifié.
2. Confirmation du périmètre réellement disponible et de l’absence de double facturation SANKOFA ONE par l’administrateur.
3. Réservation atomique d’une seule création de demande Wave.
4. En cas d’incertitude réseau, recherche de la référence conservée ; aucun second appel de création automatique.
5. Confirmation exclusivement par lecture fournisseur vérifiant référence, session, montant, devise et états `succeeded` + `complete`.
6. Les confirmations répétées ne réécrivent pas un paiement confirmé et ne changent aucun statut fiscal.

Les commandes sont privées et leurs écritures sont réservées au serveur. Une autorisation de tarifs ne rend pas disponibles des fonctionnalités proposées : leur périmètre doit être confirmé avant encaissement. Aucun abonnement, quota, accès API ou droit de stockage supplémentaire n’est automatiquement activé. Le règlement d’une période n’est pas un prélèvement récurrent.

**Non testé en réel :** création d’une session auprès de Wave, paiement, encaissement, limites du portefeuille et retour sur la version publiée. Aucun appel réel de création ou transfert n’a été effectué. CinetPay reste non activé, avec identifiants manquants.

## Sécurité corrigée

### Signature du mandat

L’analyse approfondie identifiait une approbation possible avec une simple ligne de signature sans fichier valide.

- Écriture de preuve réservée au serveur ; consentement requis et texte dérivé du pays du dossier.
- Contrôle du propriétaire et du statut avant traitement.
- Vérification PNG, dimensions 600×180, limite de taille et de décompression, contenu non vide, en-tête unique et intégrité du fichier.
- Empreinte enregistrée côté serveur et contrôle des mêmes propriétaire, dossier, fichier et signataire lors d’une reprise.
- Conservation du fichier privé et blocage de sa modification/suppression par les clients.
- Captures asynchrones annulées après effacement ou début d’un nouveau tracé ; un simple toucher sans tracé ne produit pas de signature.
- Accord impossible sans preuve contrôlée et fichier conservé ; aucune délivrance fiscale fictive.

Une signature réelle de test a été dessinée depuis l’écran mobile, enregistrée puis relue avec comparaison de son empreinte. Le dossier fictif est passé à `READY_TO_SUBMIT`, pas à une décision officielle. Le fichier et le dossier ont été supprimés après essai.

**Impact de mise en ligne :** l’ancien enregistrement direct de signatures est désormais refusé. La nouvelle interface doit être publiée pour accepter les nouvelles signatures sur le site public. Les accords et décisions déjà enregistrés ne sont pas modifiés. Il s’agit toujours d’une signature simple, sans certification d’identité ni qualification juridique automatique.

### Autres protections

- Remplacement de la règle de cache susceptible de traitement coûteux par un vérificateur autonome à longueur bornée et parcours linéaire ; chemins privés et paiements toujours exclus.
- Dépendance `ws` mise à jour de 8.21.1 à 8.23.1 ; nouvelle analyse des dépendances sans vulnérabilité connue dans 61 dépendances de production.
- Annulation/effacement des données mises en mémoire lors de déconnexion ou changement de compte, sans effacer inutilement les lectures publiques initiales.
- En cas de panne du contrôle d’habilitation, l’administration affiche une erreur avec reprise, au lieu de prétendre que le compte n’est pas rattaché. Les erreurs de dossiers/pièces sont également distinguées des listes vides.
- Indication de vérification pendant les contrôles d’accès, sans affichage des données réservées à l’équipe.

Les deux nouveaux signalements ont été clôturés avec l’outil de gestion après vérification. Le contrôle rapide ne signale pas d’exposition. La dernière analyse approfondie ne constitue pas un test d’intrusion exhaustif ni une certification de l’ensemble des modifications.

## Traductions

- Complément des fragments de titres, étapes, délais et noms de pays dans les dictionnaires EN/PT/ES/AR.
- Séparation des libellés de procédure de la phrase déjà localisée, pour éviter que des termes français restent incorporés dans un texte anglais ou portugais.
- Choix explicite lors d’une arrivée directe sur un pays multilingue ; aucune première langue implicitement enregistrée.
- Sur échec de chargement du dictionnaire : restauration des textes de référence, état d’erreur et reprise sans rechargement ni perte de saisie.
- Les zones `translate="no"` restent intactes, même lorsqu’un texte précédemment traduit est déplacé dans une zone protégée.

Ghana/anglais, Angola/portugais, Maroc/arabe et Cameroun/choix anglais ont été vérifiés dans le navigateur. La panne de dictionnaire et sa reprise ont été testées par injection simulée dans le mécanisme réel de traduction ; un blocage de module dans le navigateur n’était pas un signal fiable et n’est pas revendiqué comme recette réseau. Une relecture linguistique/fiscale humaine reste nécessaire.

## Vérifications

- **417 tests réussis dans 37 fichiers lors de la suite complète finale à 14:24.**
- Neuf assertions de commandes privées/création unique en base, avec annulation des données fictives.
- Contrôle en base : signature fictive sans preuve refusée, statut inchangé, écritures client et lecture anonyme interdites.
- Commande propriétaire fictive enregistrée et relue après rechargement, paiement indisponible avant validation de l’équipe.
- Refus des pages équipe pour un client sans rôle : contrôlé après la fin de la vérification, pas seulement sur l’URL transitoire.
- **93 contrôles de pages** : 13 pages à 390/768/1440 px et les 54 pages pays à 390 px, sans erreur JavaScript ni débordement constaté.
- En-tête testé pour visiteurs et clients à 375/390/507/768/1440 px.
- Titre « Ta » et clic E-DFE → CI testés à 390/507/1440 px.
- Journal de compilation : dernières entrées `build OK`. Aucun build ou typecheck manuel ajouté ; contrôles automatiques de la plateforme utilisés.

Les échecs initiaux ont servi à corriger les droits hérités de la nouvelle table et une erreur de simulation des validateurs. Certains contrôles de navigateur lisaient une URL ou un titre avant la fin d’un contrôle d’accès ; ils ont été repris avec attente du résultat effectif. Aucune alerte n’a été ignorée pour masquer un échec.

## Principaux fichiers

- Catalogue et tests : `src/lib/pricing.ts`, `src/lib/wave-offers.ts`, `src/test/pricing.test.ts`.
- Commandes : `src/lib/wave-orders.functions.ts`, `src/lib/wave-checkout.server.ts`, nouvelles pages privées de paiement et tests associés.
- Signature : `src/lib/signature.functions.ts`, `src/lib/signature-proof.server.ts`, page dossier, tests PNG/limites et assertions SQL.
- Traductions : `src/lib/dom-translate.ts`, `src/lib/ui-lang.ts`, `src/lib/country-copy.ts`, page pays, dictionnaires et tests.
- Présentation : accueil, en-tête, sélecteur pays et Tarifs.
- Isolation : `src/lib/session-cache.ts`, racine et tests.
- Hors connexion : `src/lib/pwa-policy.ts`, `vite.config.ts`, tests de chemins.
- Changements de base : migrations 0018 à 0022 ; types et arbre de routes régénérés par la plateforme.

## Compléments connexion et centre fiscal (13:36–14:23)

- Connexion Lovable retirée de l’écran et fournisseur désactivé ; Google et e-mail déjà actifs, confirmés par les paramètres publics hébergés. Les comptes et droits existants ne sont pas modifiés.
- Formulaires récupérables après panne réseau ; les demandes de réinitialisation échouées ne sont plus présentées comme envoyées. L’inscription revient vers une page publique, pas une page protégée.
- Connexion du numéro utilisé sur WhatsApp préparée via vérification native **SMS**, avec numéros internationaux validés, création de compte seulement en mode inscription, session obligatoire après validation. Le service SMS est **désactivé dans les paramètres hébergés** : aucun code demandé, aucun accès par numéro actif. Configuration à réaliser dans More → Users → Auth settings → Phone settings avec un prestataire SMS ; WhatsApp n’est pas un fournisseur de connexion natif.
- RCCM déposé → section « Centre fiscal du siège social » immédiate. Siège, commune/localité et quartier séparés du lieu d’activité. Sauvegarde privée par RPC propriétaire, fusion conservant les autres champs, affichage « déclaré / à confirmer », jamais affectation officielle.
- Essai client réel avec compte et documents fictifs : dépôt RCCM, saisie siège/centre, sauvegarde, relecture après rechargement, refus d’écriture sur le dossier d’un autre propriétaire. Les deux dossiers et le fichier fictifs ont été supprimés ; champs préexistants préservés ; aucun dépôt officiel ni e-mail déclenché par ces essais.
- Organigramme fourni **mai 2026**, 70 pages : lecture automatique limitée à 50 pages puis extraction locale des pages régionales restantes. Annuaire des 24 directions avec une sélection de CDI/SAID/SAI directement documentés. L’annuaire n’est pas exhaustif des services et ne contient ni agents nominatifs, ni coordonnées inventées, ni limites territoriales. Les CDI, services d’assiette et conservation foncière ne sont pas interchangeables. La recherche par nom facilite le choix déclaratif, sans rattachement automatique.
- DGI : localisateur officiel https://www.dgi.gouv.ci/geolocalisation relié. Le portail fourni https://cadastrenational.dgi.gouv.ci/ renvoie vers HTTPS mais son certificat n’a pas pu être validé (lecture passerelle et contrôle TLS direct échoués). Lien accompagné d’un avertissement ; aucun contournement TLS, import cadastral, envoi privé, intégration distante ou appel d’affectation.
- **Blocage territorial :** l’organigramme démontre l’existence et la hiérarchie des services, pas les frontières commune/quartier → centre compétent. Un référentiel DGI de compétence territoriale validé et les exceptions DGE/DME/régime restent nécessaires pour une attribution administrative fiable. L’adresse d’un centre déclaré peut être cherchée sur Google Maps seulement à la demande ; le siège et les documents clients ne sont pas envoyés.
- Accueil compact vérifié à 375/390/507/768/1280/1440 px ; diagnostic visible et cliquable dans l’écran 507×489. L’aperçu distant servait encore le commit antérieur du 7 décembre 12:06 : modifications locales non encore enregistrées. Le site public affiche toujours « Votre… » et nécessite publication explicite ; aucune publication automatique.

## Suites du document et blocages

- Publication de l’interface sécurisée et recette sur le domaine public : décision de mise en ligne requise ; aucune publication automatique.
- CinetPay : identifiants et environnement de test non fournis.
- WhatsApp automatique et interopérabilité SANKOFA : connexions/autorisation et clé d’accès manquantes ; les liens manuels existants restent disponibles.
- Transmission fiscale, extension des pays, couleurs non vérifiées et nouveaux formulaires : administrations, spécialistes locaux et sources officielles vérifiables nécessaires.
- Exploitation VPS, restauration et disponibilité 99,9 % : procédure d’exploitation, environnement cible et observation dans la durée nécessaires ; objectifs non certifiés.
- Objectif 2,5 s et WCAG 2.2 AA : pas de certification ou de mesure de production revendiquée pour ce lot.
- Stores et USSD : projet mobile/comptes éditeur, contrat opérateur et code attribué nécessaires.
- LEGALIS AFRICA et SANKOFA ONE n’ont pas été modifiés dans ce projet.
Contrôle complémentaire : annuaire Cocody → CDI Cocody / Abidjan Nord I / PDF p.31 ; sélection déclarative, sauvegarde et relecture depuis le dossier connecté réussies. Aucune adresse attribuée automatiquement ; suppression des deux dossiers et preuve fictifs confirmée.
