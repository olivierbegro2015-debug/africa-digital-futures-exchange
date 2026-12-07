# Améliorations prioritaires — 7 décembre 2026

## Réalisé
- Titre visible précédent rétabli à la demande du propriétaire ; référencement E-DFE AFRICA et distinction assistance/délivrance conservés.
- Accueil simplifié en six entrées : diagnostic gratuit, préparation DFE, modification, attestation, passeport, suivi. Préparation passe par le diagnostic ; modification/passeport renvoient aux entreprises, suivi à l’espace client. L’attestation ouvre une demande à l’équipe sur WhatsApp, pas une délivrance automatisée fictive.
- Accès DJELI IA à l’accueil, dans les questions fréquentes, sur la barre mobile et via bouton flottant unique. WhatsApp reste disponible en parallèle et dans DJELI. Aucune transmission automatique de conversation IA ou de pièce vers WhatsApp.
- Dialogue accessible au clavier, hauteur limitée à l’écran, conversation privée conservée uniquement en mémoire et effacée au changement de compte. Une erreur conserve la question, permet de la modifier ou de relancer explicitement ; aucun renvoi automatique.
- Publicité vocale DJELI non testée retirée des services. Modèle et fonctionnement serveur existants conservés.
- Deux alertes critiques d’attribution de rôles corrigées par vérification de l’identité/adresse. Correction déjà active dans la base commune ; détails dans `docs/security-scan-2026-12-07.md`.
- Aucun montant, paiement, entitlement ou droit existant modifié ; couleurs pays, photos et logo préservés ; aucun autre projet modifié.

## Preuves et tests
- 214 tests Vitest réussis, dont 76 assertions tarifaires.
- Cinq assertions réelles en base, données fictives intégralement annulées ; test conservé dans `src/test/team-security.sql`.
- Vérification des fonctions appliquées par relecture en base.
- Navigateur : accueil et six entrées contrôlés à 390, 768 et 1440 px sans débordement ; fenêtres DJELI également à 507×489. Fermeture Échap vérifiée.
- Compte fictif connecté : vraie réponse IA DFE CI reçue, rappel de la compétence exclusive de l’administration, aucune erreur de page.
- Échec réseau 503 simulé : aucune relance automatique, question conservée puis remise dans le champ après « Modifier la question ».
- WhatsApp : ouverture en nouvel onglet de l’adresse attendue avec texte prédéfini ; destination interceptée pour éviter l’envoi. Aucune réception ni connexion Meta prétendue.
- Traductions EN/PT/ES/AR actualisées ; dernier contrôle automatique de compilation : build OK. Aucune commande manuelle de compilation/typecheck ; validation assurée par le contrôle automatique du projet.

## Fichiers
`src/routes/index.tsx`, `src/components/djeli.tsx`, `src/components/djeli-trigger.tsx`, `src/components/app-access.tsx`, `src/lib/services.ts`, traductions `src/lib/i18n/ui.*.json`, migration `0015_verify_team_email_before_roles.sql` et métadonnées générées, test SQL, `AGENTS.md`, `roadmap.md`, rapports.

## Limites restantes
- Aucun paiement/renouvellement facturé : tarif affiché reste une proposition. Pas de nouveau mécanisme de paiement ni de rapprochement SANKOFA ; accès prestataire requis.
- WhatsApp Business automatique attend la connexion Meta ; lien manuel opérationnel seulement.
- 16 avertissements sécurité restent à qualifier ; nouvelle analyse de sécurité après corrections non exécutée. Ne pas considérer la confidentialité complète comme certifiée.
- Performance 2,5 secondes, disponibilité 99,9 %, restauration, MFA, export VPS et recette exhaustive restent des objectifs non certifiés ; nécessitent mesures et procédures d’exploitation.
- Pas de nouvelle activation de pays sans validation locale ; pas de faux NCC/DFE.
- Publication volontaire non effectuée : les améliorations visibles atteindront le domaine public à la prochaine publication. Le correctif de sécurité de base n’attend pas cette publication.