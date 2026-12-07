<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Payment test UI uses a pure in-memory simulator, never provider calls, so demo actions cannot collect funds.
- Wave orders need admin scope/no-duplicate review; checkout is single-use, reconciliation verifies stored amounts/session IDs. No tax status or unbuilt entitlement changes.
- Private file viewing uses authenticated downloads via `private-files.ts`, never transferable signed links; current access is checked on every open.
- Security lookups respect caller RLS or bind agent IDs to the caller; initial verification fields are server-owned and passport revocation is irreversible, preserving existing workflow rules.
- Browser DJELI history/navigation is quoted untrusted data, never forwarded as assistant authority; document AI writes require ownership.
- CI localization is client-declared `cases.location_data`, saved via owner-scoped RPC; the preparatory PDF never impersonates cadastral proof, and Google Maps is opt-in with device/manual coordinates and no private-record caching.
- Offline uses generateSW in dist/client with one preview-guarded registrar; cache only allowlisted public pages/static assets. Serialize the self-contained bounded asset matcher; never cache private/API pages.
- Proposed pricing lives in a numeric browser-safe catalog in `src/lib/pricing.ts`, tested independently and rendered by Tarifs; displaying a proposal must never activate billing or entitlements.
- Tutorial instructions live in tutorial-guide.json; Word generation and the public help page share it to avoid divergent guidance. Tutorial media uses CDN pointers and caption files, never client records.
- Authority-inspired themes use `src/lib/tax-branding.ts` and a shared country context across public and client pages; store verified source URLs/dates, never guess a missing palette or imply official affiliation.
- Country selector flags use CDN-backed SVG pointers resolved by `src/lib/flags.ts` instead of emoji so they display consistently across devices.
- Diagnostic orientation logic lives in `src/lib/diagnostic.ts` with tests in `src/test/diagnostic.test.ts`; keep it pure so rules stay testable.
- A preselected diagnostic country uses the same explicit language gate as country selection; choosing its language must not add an answer-history entry or reset answers.
- Diagnostic handoff uses a validated browser-safe payload and a stable case id; retain it until a successful owner-scoped save so retries do not create duplicates.
- Public DOM translation mounts with the leaf route after hydration; client-only private pages use the shared root translator to avoid mutating streamed SSR text before React hydrates.
- Keep the public XML sitemap on the published origin and include only public content pages; exclude client, staff, auth and shared passport pages to protect private URLs.
- Country packs are data in `src/lib/countries.ts`; never hard-code one country's rules in components (spec requires per-country packs).
- Shared header/footer live in `src/components/site-chrome.tsx`, rendered once in `__root.tsx`; reuse its partnerLinks for outbound partner navigation so menu and footer destinations stay consistent.
- SANKOFA ONE sync goes through its public API v1 (`src/lib/sankofa.server.ts`, key in `SANKOFA_ONE_API_KEY`); only catalog data is shown publicly, client data waits for signed-in accounts.
- Country hero photos are CDN pointers in `src/assets/heroes/<code>.json`, resolved by `src/lib/heroes.ts`.
- Country page headlines use the country's first official language via `src/lib/country-copy.ts`.
- Client pages use ssr:false _authenticated gates and browser RLS; case statuses move by triggers. Cancel/clear cached queries on account changes to avoid cross-account stale views.
- Case documents live in private bucket `case-documents` under `<user_id>/<case_id>/`.
- Case deposits and notified decisions use `case-actions.functions.ts`: RLS/RPC mutations precede server-only managed email sends (`case-mail.server.ts`), with event/recipient idempotency and account-derived recipients; no email queues or email SQL. Notifications go to the client and assigned staff, or admins when unassigned, to avoid leaking cases to unrelated staff.
- Staff back-office at `/back-office` (roles in `user_roles`, `is_staff()`); staff change status/review docs only via `staff_set_case_status` / `staff_review_document` RPCs, whose transition map is mirrored in `src/lib/cases.ts` — keep both in sync. Country-specific step wording: `countryStatusLabel` in `src/lib/cases.ts` (from country packs). Doc review auto-moves case status via trigger `advance_case_on_review`. Country rule validation: `country_validations` + `staff_save_country_validation`/`admin_decide_country_validation`; trigger blocks SUBMITTED+ for non-validated countries. Cases auto-assign to least-loaded staff (trigger `auto_assign_case`); client approval via `client_approve_case`; late-case rule `isLate` in cases.ts. Team management (admins only) uses `admin_*` RPCs + `team_invites`; invites are granted by the auth.users insert trigger.
- UI languages (fr default, en/pt/es/ar): country packs expose `uiLanguages`; `selectCountryLanguage` requires an explicit supported choice when several exist, so the country selector opens a language dialog before navigation rather than silently choosing the first. `src/lib/dom-translate.ts` swaps French text using `src/lib/i18n/ui.*.json`. After adding French UI text, run `bun scripts/i18n-extract.ts` to translate new strings. Mark user data with translate="no".
- Required documents per country/legal form: `src/lib/requirements.ts`; tax deadlines: `src/lib/tax-calendar.ts` (pure, tested in src/test/country-tools.test.ts).
- AI document reading: `analyzeDocument` in `src/lib/doc-ai.functions.ts` stores a proposal in `case_documents.ai_check`; it never accepts/rejects (staff decide).
- Client signatures use server-validated nonblank PNGs and consent; only the server records proof. Approval requires verified retained files; discard stale canvas captures and preserve simple-signature limits.
- Per-country client journey (steps, manual/auto actor, indicative delays): data in `src/lib/journeys.ts`, rendered on /pays/$code when present.
- Companies (`companies`) own cases via `cases.company_id`; `cases.kind` = REGISTRATION or a change kind from `src/lib/lifecycle.ts` (docs per kind there).
- Fiscal passport: `fiscal_passports` tokens; public `/passeport/$token` reads via `getPassport` (admin client, summary only, never files).
- DJELI assistant: one dialog in `__root`, opened through `djeli-trigger.tsx` by a browser event; authenticated requests remain server-side, conversation state is session-scoped and never stored offline, to keep all entry points consistent without retaining private chats.
- Team role grants require confirmed account email and a matching verified identity; auth lifecycle updates retry pending invitations, to prevent unverified OAuth claims granting staff access.
- Official tax forms: catalog + field coordinates in `src/lib/official-forms.ts` (blank PDFs as CDN assets), filled in the browser by `src/lib/form-fill.ts` with pdf-lib; client values in `case_form_data`. Never invent a form: only real authority PDFs.
- New official form packs record source verification dates and PDF revisions, with applicability notes where required; this keeps the published blank and its pre-fill scope traceable without claiming official acceptance.
- Tax-office desk at `/administration`: agents are `tax_agents` rows (email → one country, admin-managed in Équipe); they see only filed cases of their country (`agent_country`/`agent_case_ids`) and act only via `authority_*` RPCs; issuing requires the number + an uploaded official file (`officiel-*`). Stats in `src/lib/authority.ts`; client progress step via `progressStep` in cases.ts.
- RCCM prerequisite: `cases.rccm_*` columns, client `client_set_rccm` + staff `staff_verify_rccm`; trigger `block_submit_without_rccm` blocks SUBMITTED for REGISTRATION cases until VERIFIED. Embeds of case_documents from cases must name `case_documents_case_id_fkey` (two FKs now).
- Native OTP verifies phones; centre drafts never prove assignment.
