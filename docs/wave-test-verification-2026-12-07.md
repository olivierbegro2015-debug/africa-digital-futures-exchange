# Wave Business — vérification sans encaissement

## Résultat du 7 décembre 2026

La connexion **Wave Business Payments** déjà liée au projet a été contrôlée par une recherche en lecture seule. Il s’agit du service de paiement Wave Business, pas du logiciel comptable Wave Apps.

Requête : `GET /v1/checkout/sessions/search`, avec la référence fictive `EDFE-TEST-NO-PAYMENT-20261207-1143-001`.

Résultat réel : **HTTP 200**, corps `{"result":[]}`. La recherche est acceptée et ne trouve aucune session pour cette référence fictive. Aucune session n’a été créée, aucun paiement n’a été demandé et aucun fonds n’a été encaissé. Cette lecture utilise la connexion existante ; elle ne prouve pas qu’un environnement sandbox distinct est configuré.

## Tests simulés

Commande : `bunx vitest run src/test/wave-preparation.test.ts src/test/cinetpay-preparation.test.ts src/test/payment-verification.test.ts src/test/pricing.test.ts --maxWorkers=2`.

**115 tests réussis**, dont **21 tests Wave**, 15 CinetPay, 3 de confirmation et 76 de tarifs. Les appels réseau des tests sont entièrement interceptés avec des valeurs fictives non utilisables comme identifiants.

Cas Wave vérifiés :

- Recherche GET seule via le connecteur lié, référence exacte et encodée, sans corps de création, cache ni redirection suivie.
- Absence de chaque identifiant : arrêt avant toute requête.
- Référence vide, montant nul ou décimal : arrêt avant toute requête.
- Paiement terminé simulé : confirmation uniquement si référence, montant et devise sont exacts et si `payment_status=succeeded` et `checkout_status=complete`.
- Paiement en attente, session incomplète, référence différente, mauvais montant, mauvaise devise et affirmation de redirection : aucune confirmation.
- Résultats vides ou mal formés, ainsi que sessions non correspondantes : rejet ou exclusion.
- Erreurs fournisseur : masquage des deux identifiants, sans nouvelle tentative ni contournement du connecteur.
- Erreur réseau et JSON invalide : aucune confirmation ni relance automatique.

## Changements et limites

Ajout de `src/test/wave-preparation.test.ts`, de ce rapport et mise à jour de la feuille de route. Aucun changement du code de paiement existant, des tarifs, des données, des droits, de l’authentification ou des écrans. L’aperçu indique `build OK` après l’ajout des tests. Aucune publication.

La fonction `verifyWavePayment` n’est appelée par aucun écran ou endpoint de l’application actuelle. Elle retourne une vérification, sans enregistrer de paiement ni accorder de droit d’abonnement.

La vérification couvre **la recherche réelle en lecture seule et les réponses simulées**, pas un parcours client réel de paiement, un encaissement, un remboursement, un webhook ou un rapprochement durable. Ces fonctions restent non activées et n’ont pas été testées ici.