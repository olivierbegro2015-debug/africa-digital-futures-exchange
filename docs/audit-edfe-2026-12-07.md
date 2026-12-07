# Audit prioritaire E-DFE AFRICA — 7 décembre 2026

## Résultat et périmètre
Lot non destructif sur le projet existant, uniquement dans l’aperçu. Aucune publication, migration, modification de droits, transaction réelle ni activation externe payante. Les sites LEGALIS AFRICA et SANKOFA ONE n’ont pas été modifiés. Tarifs numériques, authentification, routes, palettes pays et fichiers du logo/icônes préexistants conservés.

Le nom public global est désormais « E-DFE AFRICA — Assistance DFE et identité fiscale numérique ». Les noms locaux E-DFE/E-TIN/etc. sont conservés. Aucun contenu public « Africa Digital Futures Exchange » trouvé dans src/public hors nom d’hébergement historique ; ce nom d’hébergement n’a pas été renommé.

## Pages inspectées
- Navigateur à 390 × 844, 768 × 1024 et 1440 × 1000 : `/`, `/services`, `/diagnostic`, `/parcours`, `/pays`, `/pays/ci`, `/pays/gh`, `/tarifs`, `/tutoriels`, `/sankofa`, `/auth`, `/reset-password`, `/passeport/invalid-audit-token`, page inexistante de contrôle (404).
- Session de compte fictif : `/espace`, `/entreprises`, `/coffre`, `/dossiers/$id`, `/administration` sans habilitation, `/back-office` sans rôle (renvoi à l’espace client).
- Lecture du code : autres pages pays, détails équipe, validation pays, équipe, diagnostic, exigences documentaires, tarifs, registre RCCM, signature, passeport, calendrier, hors connexion et envois de notifications. Ces lectures ne valent pas test de chaque action administrative.

## Anomalies et corrections
| Priorité | Preuve initiale | Correction / état |
|---|---|---|
| P1 | Diagnostic terminé : seul lien `/parcours`, aucune valeur `edfe.pendingDiagnostic` ; « Nouveau dossier » ne pouvait donc ouvrir un dossier. | Action explicite d’ouverture préparatoire rétablie, lien vers les prix et absence de paiement précisée. Ouverture réelle et relecture SARL réussies avec un compte fictif. |
| P1 | `/espace` supprimait le diagnostic avant réussite de l’insertion et n’affichait pas d’erreur. | Conservation jusqu’au succès, validation du contenu, identifiant stable et reprise d’un dossier existant pour éviter le doublon ; message de reprise ajouté. Identifiant/relecture validés en tests unitaires. Essai navigateur de coupure simulée non concluant, voir limites. |
| P1 | Passage Ghana → rechargements tarifs/tutoriels/SANKOFA/auth : erreurs React de texte serveur/client ; traduction appliquée avant hydratation de la page. | Traduction déclenchée après rendu de la page concernée ; contrôles anglais et rechargements sans erreur réussis. |
| P1 | Coffre : jointure non qualifiée vers `cases`, malgré deux relations entre dossiers et pièces ; absence d’état d’erreur fiable. | Relation `case_documents_case_id_fkey` explicitée et erreur/reprise visible. Coffre vide réel chargé avec succès, sans masquer une erreur en faux état vide. |
| P1 | Accueil : « 100 % digital », « envoi sécurisé à l’administration », 54 pays disponibles et intégrations « intégrées » ; `/sankofa` indiquait aussi « Actif » sans condition. | Promesses limitées à l’assistance, préparation et contrôle ; connexion catalogue conditionnelle et échanges client non activés explicités. Pages pays non validés marquées informatives. |
| P1 accessibilité | Accueil : contraste orange/blanc de 2,35:1 sur le grand titre de services (minimum 3:1). | Usage du texte primaire existant à cet endroit, sans changer la palette pays. Aucune violation axe WCAG A/AA détectée dans les 42 visites finales. |
| P2 accessibilité | `/administration` imbriquait un deuxième élément `main` ; titre de connexion masqué sur mobile. | Une seule zone principale et titre visible sur mobile ; aucune habilitation modifiée. |
| P2 SEO | Absence de canonical sur neuf pages publiques ; robots sans référence sitemap ; image OG relative à l’accueil ; connexion indexable. | Canonical public unique, référence au sitemap du domaine principal, suppression des images OG relatives plutôt que substitution, connexion noindex. Titres dédiés ajoutés aux pages équipe qui en manquaient. |
| P2 présentation | Motif de refus long conservé sur une ligne non réductible avec le nom de fichier. | Texte de refus et nom peuvent revenir à la ligne ; données utilisateur exclues des traductions. |

## Preuves et tests
- **214 tests réussis, 16 fichiers**, dont 76 tests de tarifs et 30 règles de cache hors connexion. Pas de montant modifié ; prix annuels existants égaux à dix mensualités.
- **42 visites publiques finales**, aux trois tailles demandées : aucun débordement horizontal global, aucune erreur JavaScript capturée, aucune violation axe WCAG A/AA détectée. Ce contrôle automatisé n’est pas une certification d’accessibilité ni un essai complet avec lecteur d’écran.
- Ghana → tarifs/tutoriels/SANKOFA/auth : textes existants traduits en anglais, langue `en`, aucune erreur de chargement capturée.
- Compte fictif : diagnostic CI → création d’un dossier préparatoire → choix SARL → rechargement → SARL relue ; dossier privé et coffre vide accessibles. Dossiers fictifs créés pendant l’audit supprimés ; aucun fichier client réel utilisé.
- Prix : bascule annuelle INCLUSION à **5 000 FCFA** observée et état « paiement intégré non disponible » confirmé. Aucune souscription ni transaction réelle.
- Accès équipe sans rôle : renvoi vers l’espace client. Administration sans rattachement : message d’accès réservé, sans dossier d’agent affiché.
- Liens partenaires testés auparavant sur téléphones 375/507 px depuis menu et pied de page : nouveaux onglets, destinations chargées. Destination LEGALIS normalisée dans ce lot vers l’URL demandée `https://www.legalisafrica1.com/`. Contrôle de la destination finale de cette URL normalisée à confirmer si non indiqué dans la conclusion.
- Build/typecheck automatiques : dernière entrée contrôlée « build OK ». Les vérifications sont celles du service de compilation ; aucun build/typecheck parallèle manuel exécuté.
- Captures d’aperçu et relevés temporaires : `/tmp/browser/audit-edfe/` (non pérennes). Aucune session ni secret joint au rapport.

## Sécurité, confidentialité et limites
Le contrôle de sécurité rapide n’a signalé aucune anomalie. **L’analyse approfondie du code est en cours sur la version enregistrée avant ce lot** ; ce résultat rapide ne prouve pas la sécurité complète. Aucune politique RLS ni aucun rôle de production modifié.

La lecture des dossiers par un deuxième client, les liens signés interdits, les pièces privées, le passeport partagé actif/révoqué et les actions réservées aux agents n’ont pas été testés de bout en bout dans ce lot. Ne pas considérer l’isolation complète comme vérifiée.

Les essais navigateur de coupure simulée puis reprise sont restés bloqués pendant l’interception réseau et ne constituent pas un test réussi de reprise. Le parcours réel sans interception a réussi ; la conservation du contenu et l’identifiant stable ont des tests unitaires. Aucun dépôt valide n’a été effectué pendant ce lot, afin de ne pas déclencher de notifications à l’équipe réelle ou de lecture IA ; RCCM, signature, contrôle, complément, délivrance et collecte n’ont donc pas été rejoués intégralement.

Le simulateur fiscal figure dans la grille proposée, mais aucune simulation chiffrée n’a été vérifiée. Les offres d’abonnement et capacités décrites restent des propositions, sans activation. La règle de non-double facturation reste une promesse d’offre, sans moteur de facturation à tester.

La gratuité administrative de la DFE ne doit pas être affirmée universellement : le parcours CI contient une référence de frais de 5 000 FCFA issue des sources précédentes, non revérifiée juridiquement dans ce lot. Honoraires privés séparés et frais officiels éventuels à confirmer ; aucun montant changé.

Les nouveaux textes français peuvent nécessiter une traduction supplémentaire dans EN/PT/ES/AR. Les dictionnaires et médias existants ont été conservés ; aucune génération externe payante déclenchée pour ce lot.

Le logo/icônes présents n’ont pas été modifiés ni imités. Aucun fichier original officiel assorti d’une preuve de provenance n’a été fourni pour cet audit ; son authenticité ne peut donc pas être certifiée et aucun substitut n’a été créé.

## Priorités restantes, nécessitant validation
1. **Complétude documentaire** : les triggers passent au contrôle après un document, puis après acceptation des seuls documents existants, non de toutes les pièces exigées. Le texte « dossier complet » a été retiré et une alerte ajoutée ; les règles de base restent inchangées. Validation métier nécessaire avant de modifier les transitions.
2. **RCCM associations / pays non OHADA** : obligation générale de RCCM dans le dépôt, alors que la checklist association prévoit un récépissé. Exemptions et équivalents locaux à valider avant correction coordonnée en base et dans l’écran.
3. **Entreprise/passeport après délivrance** : identifiant officiel enregistré sur le dossier mais pas rapproché de `companies.tax_id`. Risque de passeport incomplet et de nouvelle immatriculation proposée ; constat de code, pas délivrance réelle testée. Règle de rapprochement et gestion des identifiants divergents à valider.
4. **WhatsApp** : contact manuel fonctionne ; aucune connexion Business utilisable trouvée et l’autorisation Meta initiale n’a pas abouti. Connexion, réception durable sécurisée, suivi et essai de message à réaliser avant de revendiquer une messagerie intégrée. Lien de connexion : https://lovable.dev/connectors/whatsapp/connect?workspace=brgO4Q6kqcW9nzl83jVF
5. **Hors connexion** : règles unitaires vérifiées ; service worker publié et consultation réelle hors réseau non vérifiés. Aucune publication faite pour ce test, données privées toujours exclues de la politique de cache.
6. **Suite sécurité et performance** : attendre le rapport approfondi, tester deux comptes fictifs indépendants, profiler la version de production. Aucun score Lighthouse/Core Web Vitals ni diagnostic exhaustif des performances établi sur le serveur de développement.

## Fichiers modifiés
- `AGENTS.md`
- `public/robots.txt`
- `roadmap.md`
- `src/components/site-chrome.tsx`
- `src/lib/diagnostic-handoff.ts`
- `src/lib/dom-translate.ts`
- `src/routes/__root.tsx`
- `src/routes/_authenticated/administration.tsx`
- `src/routes/_authenticated/back-office/equipe.tsx`
- `src/routes/_authenticated/back-office/index.tsx`
- `src/routes/_authenticated/back-office/pays.$code.tsx`
- `src/routes/_authenticated/back-office/pays.tsx`
- `src/routes/_authenticated/coffre.tsx`
- `src/routes/_authenticated/dossiers.$id.tsx`
- `src/routes/_authenticated/espace.tsx`
- `src/routes/auth.tsx`
- `src/routes/diagnostic.tsx`
- `src/routes/index.tsx`
- `src/routes/parcours.tsx`
- `src/routes/passeport.$token.tsx`
- `src/routes/pays/$code.tsx`
- `src/routes/pays/index.tsx`
- `src/routes/reset-password.tsx`
- `src/routes/sankofa.tsx`
- `src/routes/services.tsx`
- `src/routes/tarifs.tsx`
- `src/routes/tutoriels.tsx`
- `src/test/diagnostic-handoff.test.ts`
- `src/test/diagnostic-language.test.tsx`

## Réversibilité
Changements de code versionnés dans un commit dédié ; aucun changement de schéma ou de droits à annuler. Le site public reste sur sa version publiée tant qu’une publication manuelle n’est pas décidée.
