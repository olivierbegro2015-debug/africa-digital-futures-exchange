# Contrôle mobile Wave Business et CinetPay — 7 décembre 2026

## Périmètre et limite importante

Les fonctions de vérification Wave Business et CinetPay ne sont reliées à aucun écran de paiement. Il n’existe donc pas de parcours interactif fournisseur à exécuter sur téléphone dans l’application actuelle. Aucun écran de test ou de paiement n’a été ajouté pour ce contrôle.

Deux vérifications distinctes ont été réalisées :

1. Contrôle de l’interface existante sur Chromium en simulation mobile, **390 × 844** et **507 × 489**.
2. Relance des tests de vérification fournisseurs avec toutes les requêtes réseau interceptées.

Ce résultat ne constitue pas un test de paiement dans un navigateur mobile ni une validation sur un téléphone physique.

## Résultats navigateur

- `/tarifs` : prix BUSINESS **5 000 FCFA/mois**, passage à **50 000 FCFA/an**, puis retour au montant mensuel vérifiés sur les deux dimensions.
- Mention « Paiement intégré non disponible à ce stade » visible.
- Aucun débordement horizontal global sur la page Tarifs.
- Aucune erreur JavaScript observée pendant le contrôle Tarifs.
- **Zéro appel fournisseur** pendant Tarifs et la navigation vers Diagnostic ; les adresses de vérification fournisseur étaient interceptées et bloquées en garde-fou.
- Lien « Diagnostic gratuit » : arrivée sur `/diagnostic`, titre « Quelle démarche vous concerne vraiment ? » et première question contrôlés après rendu. Les premières captures conservaient la position de défilement ; les captures d’arrivée ont été refaites après attente du titre et retour en haut de page.

Captures de contrôle conservées temporairement sous `/tmp/browser/payment-mobile/` : tarifs, annuel, paiement indisponible et arrivée sur diagnostic pour chaque dimension. Ces fichiers temporaires ne sont pas des livrables persistants.

## Résultats des simulations

Commande : `bunx vitest run src/test/wave-preparation.test.ts src/test/cinetpay-preparation.test.ts src/test/payment-simulated-journeys.test.ts src/test/payment-verification.test.ts src/test/pricing.test.ts --maxWorkers=2`.

**138 tests réussis** : Wave 28, CinetPay 23, parcours simulés 8, confirmation 3, tarifs 76. Les erreurs, attentes, refus et reprises restent testés au niveau des fonctions de vérification, pas à travers un écran mobile fournisseur inexistant.

## Absence d’activation

Aucun appel réel à Wave ou CinetPay, aucune création de session ou demande de paiement, aucun encaissement, aucune modification de données, de tarifs ou de droits, et aucune publication. Seuls ce compte rendu et la feuille de route ont été ajoutés ou mis à jour.