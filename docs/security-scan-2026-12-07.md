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
Le scanner rapide de base et les autres contrôles n’ont pas signalé de problème, mais ne remplacent pas cette analyse. Les détails sont conservés dans les résultats du contrôle de sécurité Lovable. La correction des deux erreurs est appliquée à la base partagée entre aperçu et site publié, avec autorisation explicite ; aucun rôle existant n’a été retiré ni réattribué. Les 16 avertissements restent à analyser et aucune nouvelle analyse complète n’a été exécutée après correction. Aucun secret ni dossier personnel n’est reproduit ici, aucune publication effectuée.