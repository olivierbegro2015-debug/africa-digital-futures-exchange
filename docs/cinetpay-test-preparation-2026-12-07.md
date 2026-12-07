# CinetPay — préparation de test sans activation

## Résultat du 7 décembre 2026

La préparation est finalisée **pour des tests simulés uniquement**. Aucune transaction n’a été créée et aucun appel n’a été envoyé à CinetPay. Aucun paiement, abonnement, droit client, tarif ou dossier n’a été modifié. Pas de publication.

Les identifiants `CINETPAY_API_KEY` et `CINETPAY_SITE_ID` sont absents de la configuration. Aucun secret n’a été demandé, inventé ou enregistré. Les valeurs fictives utilisées dans les tests sont uniquement des données de test interceptées et ne constituent pas des identifiants utilisables.

## Périmètre technique

- La fonction serveur existante appelle exclusivement `POST https://api-checkout.cinetpay.com/v2/payment/check` : lecture du statut, pas initialisation de paiement.
- Aucun écran, endpoint public ni fonction d’appel client n’utilise cette fonction dans l’application actuelle.
- La référence est validée avant la requête et doit correspondre à celle attendue. La réponse doit confirmer le code `00`, le statut `ACCEPTED`, le montant exact et `XOF` ; une redirection ne prouve rien.
- Cache interdit, redirections non suivies et délai réseau maximal ajouté : 10 secondes.
- La fonction retourne une vérification, elle n’enregistre pas un paiement et n’active aucun droit. Le rapprochement durable et les notifications restent hors périmètre et non activés.

## Preuves de test

Commande : `bunx vitest run src/test/cinetpay-preparation.test.ts src/test/payment-verification.test.ts src/test/pricing.test.ts --maxWorkers=2`.

**94 tests réussis** : 15 pour le transport CinetPay, 3 pour les règles de confirmation déjà existantes et 76 pour les tarifs inchangés.

Le transport est intercepté par Vitest : aucune communication réseau réelle n’est possible pendant ces essais. Cas couverts :

1. Une seule requête de vérification avec la référence exacte, et non une demande de paiement.
2. Absence de clé ou d’identifiant de site : arrêt avant tout appel.
3. Référence vide, montant nul ou décimal : rejet avant tout appel.
4. Acceptation simulée avec montant et devise exacts.
5. Attente, refus, mauvais montant, mauvaise devise, fausse affirmation de paiement et champs absents : aucune confirmation.
6. Erreur fournisseur : identifiant fictif masqué, sans relance automatique.
7. Erreur réseau et JSON invalide : aucune confirmation ni relance automatique.

L’aperçu indique `build OK` après les changements.

## Sources et limites

La documentation officielle Checkout consultée décrit cette requête de vérification et ses réponses : https://docs.cinetpay.com/api/1.0-fr/checkout/verification.

L’initialisation est une opération distincte, volontairement absente : https://docs.cinetpay.com/api/1.0-fr/checkout/initialisation.

Ces essais ne valident **ni des identifiants marchands, ni une connexion à un environnement sandbox CinetPay**. Aucun environnement test Checkout n’a été configuré ou présumé disponible. Un essai connecté ultérieur nécessitera des identifiants adaptés et la confirmation par CinetPay d’un environnement sans encaissement ; il ne doit pas être confondu avec les simulations locales terminées ici.