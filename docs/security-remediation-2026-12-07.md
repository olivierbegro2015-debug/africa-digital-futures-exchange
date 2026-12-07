# Corrections de sécurité — 7 décembre 2026

## Périmètre et règle
Un droit de lecture ne permet pas de falsifier une vérification, interroger les habilitations d’un autre compte, prolonger un passeport ou réutiliser un accès retiré. Les décisions fiscales, tarifs et données existantes restent inchangés.

Les 16 avertissements initiaux ont été examinés individuellement et clôturés après correction. L’analyse lancée avant les changements a aussi identifié trois signalements sur les mêmes chemins d’agents : deux variantes de consultation et une adresse non vérifiée ; corrigés et clôturés également. Aucune alerte ignorée. Le contrôle rapide final ne signale rien ; ce n’est pas un test d’intrusion ni une nouvelle analyse approfondie de la version finale.

## Résultat par alerte initiale
| Identifiant interne | Correction et vérification |
|---|---|
| lov_finding_266f5e66d0e24bf7 | Analyse de pièce limitée au propriétaire avant chargement privilégié ; test du gestionnaire réel avec client simulé. |
| lov_finding_283fbbfa9837d0dd | Consultation de validation pays sous les droits de l’appelant ; client refusé, équipe autorisée, test en base. |
| lov_finding_328e65da5a717f8c_80cf2038 | is_staff respecte les règles de lecture des rôles ; autre compte masqué, rôle propre visible. |
| lov_finding_328e65da5a717f8c_ccf15a58 | has_role respecte les règles de lecture des rôles ; même test en base. |
| lov_finding_3bfee70ea4bb2cca_37dbe1b3 | agent_case_ids lié au compte appelant ; autre territoire masqué, dossiers propres conservés. |
| lov_finding_3bfee70ea4bb2cca_de6c0b83 | agent_country lié au compte et à une identité vérifiée. |
| lov_finding_432990d944c197d1 | Historique et navigation du navigateur cités comme données non vérifiées, jamais rôles d’assistant ni instructions ; tests et vraie réponse DJELI. |
| lov_finding_51195d93462e7453 | Requêtes SANKOFA limitées aux 54 pays du catalogue ; pays hors catalogue et traversée de chemin refusés. |
| lov_finding_54527fac95656f04 | Ouverture équipe via téléchargement authentifié frais, sans lien signé transférable. |
| lov_finding_5688fb0565030e7b_0d280448 | Colonnes de décision de pièce exclues des insertions client ; ACCEPTED refusé, PENDING conservé. |
| lov_finding_61786a4faf645057 | Colonnes de vérification RCCM exclues des insertions client ; VERIFIED refusé, parcours normal conservé. |
| lov_finding_6ea2c96765f7a62b | Expiration générée par le serveur, mise à jour client limitée au retrait irréversible ; durée 30 jours testée. |
| lov_finding_889b6bc30df2480a | Même correction agent_case_ids, test en base. |
| lov_finding_8f387b655019a776 | Coffre : téléchargement authentifié frais, même fichier accessible avant retrait et refusé ensuite. |
| lov_finding_e60de267cd8b1436 | Administration : même ouverture partagée, code inspecté ; politique de territoire et identité testée en base. |
| lov_finding_ef4beacedb59857b | Preuve RCCM : même ouverture partagée, code inspecté ; contrôle de retrait partagé testé. |

## Inventaire des chemins vérifiés
- Dossier client : création depuis diagnostic (`espace.tsx`) et entreprise (`entreprises.tsx`), dépôt par `case-actions.functions.ts`, analyse par `doc-ai.functions.ts` : code lu. Création entreprise/dossier et statut RCCM initial relus dans l’interface.
- Équipe : `back-office/$id.tsx`, signatures et pièces, `rccm-step.tsx` : code lu ; ouverture réelle d’une pièce fictive vérifiée.
- Coffre : documents et signatures par `coffre.tsx` : code lu ; ouverture réelle et retrait d’accès vérifiés.
- Administration : `administration.tsx`, `authority_*`, agent_country/agent_case_ids et politiques de lecture : code et définitions en base lus ; tests de territoire et d’identité réussis. Interface agent complète non rejouée dans ce lot.
- Passeport : insert/retrait dans `entreprises.tsx`, résumé public `passport.functions.ts` : code lu ; création et retrait via interface, refus d’extension/réactivation en base.
- Traitements : auto_assign_case, contrôles de dépôt pays/RCCM et lecture de rôle pour notifications : définitions/code lus ; fonctions privilégiées continuent d’utiliser leur contexte autorisé. Aucun e-mail envoyé ni événement réglé modifié.
- DJELI : serveur et interface ; vraie réponse rappelant qu’un texte du navigateur n’est pas une preuve officielle.
- Catalogue public SANKOFA : appel serveur et utilisation pays lus ; liste blanche testée. Pas de modification du projet partenaire.

## Tests et preuves
- **224 tests automatisés réussis**, dont 76 assertions tarifaires, test du gestionnaire IA refusant un autre propriétaire, contrôle des réponses de paiements et téléchargement après retrait.
- `src/test/security-access.sql` exécuté avec sous-transaction intégralement annulée : refus des consultations étrangères, insertions de validations, prolongation/réactivation ; accès légitimes conservés et agent non confirmé refusé.
- Navigateur : téléchargement réel avant retrait HTTP 200 ; nouvelle lecture après retrait HTTP 400 avec erreur fournisseur 404/not_found. Aucun lien signé remis à l’utilisateur ; aucune erreur de page dans le parcours client/DJELI réussi.
- Un premier test a révélé une lecture mise en cache ; correction par cacheNonce unique et no-store, puis reproduction réussie.
- La tentative de tester directement l’analyse IA via import navigateur n’a pas trouvé le module dans le chargement réel ; remplacée par un test du gestionnaire et non revendiquée comme essai navigateur réussi.
- Compilation automatique : build OK après changements. Aucune compilation/typecheck manuelle.
- Dossiers, fichiers, entreprises, passeports et rôles fictifs nettoyés ; fixtures SQL annulées. Aucun enregistrement réel modifié.

## Paiements préparés sans activation
Choix utilisateur confirmé : **préparer sans activer**.
- Wave Business Payments connecté ; vérification de la connexion de l’application HTTP 200, recherche de référence fictive sans paiement, aucun résultat.
- CinetPay : API officielle documentée et contrôles de confirmation préparés ; formulaire sécurisé non complété, identifiants toujours manquants. L’authentification CinetPay est dans le corps JSON et ne correspond pas aux modes d’injection du connecteur personnalisé.
- `payment-verification.ts` et `payment-providers.server.ts` préparent uniquement des lectures de confirmation : montant, devise, référence et succès fournisseur obligatoires. Aucun endpoint de paiement, commande, webhook ou activation d’abonnement ajouté ; ces étapes attendent une décision d’activation et les accès nécessaires.
- Sources : https://docs.wave.com/checkout ; https://docs.cinetpay.com/api/1.0-fr/checkout/verification ; https://docs.cinetpay.com/api/1.0-fr/checkout/initialisation.

## Limites
Pas de publication. Les corrections en base sont actives dans la base partagée ; les nouveaux écrans et fonctions nécessitent une publication ultérieure. Les anciens liens signés déjà émis expirent selon leur durée initiale ; les fichiers déjà téléchargés ne peuvent pas être effacés d’un appareil distant. Aucun statut fiscal, tarif ou abonnement n’est activé ou modifié. Aucun nouvel audit approfondi après les derniers changements ; l’absence d’alertes actives ne certifie pas l’absence de toute vulnérabilité.

## Fichiers
Migrations 0016/0017 ; `security-input.ts`, `private-files.ts`, `doc-ai.functions.ts`, `djeli.functions.ts`, `sankofa.functions.ts`, `rccm-step.tsx`, pages coffre/administration/dossier équipe ; nouveaux tests sécurité/accès/fichiers/paiements ; préparations de vérification des prestataires ; AGENTS et roadmap.