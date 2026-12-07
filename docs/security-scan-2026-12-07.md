# Analyse de sécurité approfondie — 7 décembre 2026

Analyse terminée sur la version enregistrée lors du précédent audit : **18 signalements, dont 2 erreurs et 16 avertissements**. Ce résultat ne prouve pas qu'une exploitation a eu lieu ; il interdit de conclure que tous les accès sont sûrs.

## Priorités
- Les deux erreurs d’attribution de rôles ont été corrigées après autorisation : compte confirmé et identité fournisseur avec adresse correspondante vérifiée requis ; déclenchement à la confirmation ou prochaine connexion ; protection également des invitations de comptes existants et changements de rôle. Cinq assertions réelles ont vérifié le refus des comptes non confirmés, le refus d’une identité OAuth non vérifiée, l’attribution du premier admin vérifié, la conservation d’une invitation non vérifiée et l’attribution après vérification. Les données fictives ont été annulées par sous-transaction (`src/test/team-security.sql`).
- Des avertissements concernent les colonnes de contrôle des documents, de vérification des dossiers et d’expiration des passeports : vérifier les permissions effectives et les chemins de mutation.
- Plusieurs fonctions de consultation permettent, selon l’analyse, de rechercher le rôle, le pays ou des identifiants de dossiers d’autres utilisateurs.
- La lecture IA de documents effectue des écritures privilégiées après un contrôle de lecture ; vérifier si tous les lecteurs doivent avoir ce droit.
- Des liens signés restent utilisables jusqu’à expiration après retrait d’un accès. Leur durée et la politique de révocation doivent être examinées.
- DJELI accepte l’historique fourni par le navigateur. Cet historique n’est ni une décision officielle ni une preuve ; ne jamais le transformer en historique fiscal fiable. Aucun historique DJELI n’est enregistré en base par cette fonction.
- La consultation de statut pays et la recherche publique SANKOFA nécessitent une vérification du périmètre volontairement public avant classification définitive.

## Limites et actions
Le scanner rapide de base et les autres contrôles n’ont pas signalé de problème, mais ne remplacent pas cette analyse. Les deux erreurs initiales puis les 16 avertissements ont été corrigés et clôturés après tests. Une analyse lancée avant les dernières corrections a aussi identifié trois variantes sur les mêmes accès agents, corrigées et clôturées. Résultats, preuves, inventaire et limites : `docs/security-remediation-2026-12-07.md`. Les corrections en base sont actives ; les changements d’application ne sont pas publiés. Aucun rôle réel ni dossier existant modifié. Aucune analyse approfondie de la toute dernière version n’est revendiquée.