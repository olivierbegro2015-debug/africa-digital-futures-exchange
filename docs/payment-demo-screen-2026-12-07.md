# Écran de paiement en mode test — 7 décembre 2026

## Disponible dans l’aperçu

Page `/paiement-test`, accessible depuis **Tarifs → Simulation de paiement**. Sélecteur Wave Business/CinetPay, montant fictif de 5 000 FCFA, référence et compteur de tentatives.

Parcours de chaque fournisseur : prêt → attente → refus ou erreur → reprise explicite → attente. Le changement de fournisseur ou le rechargement efface la tentative. Aucune confirmation financière ou activation d’abonnement n’est produite.

La simulation utilise un réducteur pur en mémoire dans `src/lib/payment-demo.ts`. Elle n’importe pas les vérifications serveur des fournisseurs, ne demande aucune information bancaire et n’appelle ni fournisseur ni base de données. Les boutons simulent exclusivement des états locaux, sans paiement, encaissement ou modification de droits.

Le titre et la description sont spécifiques à la page, marquée `noindex, nofollow` et absente du sitemap. La charte pays partagée est conservée. Textes ajoutés aux dictionnaires EN/PT/ES/AR via l’extraction avec une liste explicite, puisque le script habituel exclut les chemins contenant « test ».

## Vérifications

- **157 tests réussis** : 19 tests du réducteur de simulation et les 138 tests fournisseurs/tarifs existants.
- Chromium : **390×844, 507×489, 1440×1000**. Les deux fournisseurs ont été parcourus : démarrage, attente, refus, reprise, erreur et seconde reprise.
- Retour à l’état initial après rechargement, changement de fournisseur et compteur contrôlés.
- Zéro appel fournisseur, zéro erreur JavaScript observée, aucun débordement horizontal global ; exclusion du référencement confirmée.
- Captures mobiles et ordinateur examinées. Le bouton de démarrage mobile a été rapproché du haut de page pour ne pas être masqué par DJELI.
- Les captures sont temporaires dans `/tmp/browser/payment-demo/` ; elles ne sont pas des livrables persistants.

## Nouvelle demande Wave réel

Le propriétaire a ensuite demandé l’ouverture des **paiements Wave réels** aux clients. Cette demande est distincte de la simulation terminée ici. L’activation attend la confirmation des prestations et montants autorisés, puis les commandes durables et le rapprochement sécurisé. Aucune offre proposée n’a été validée implicitement et aucune transaction réelle n’a été créée pendant ce travail.

Aucune publication. Aucun changement de tarif, d’authentification, de données ou de droits.