import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type PassportView = { ok: true; company: { name: string; country: string; legalForm: string | null; taxId: string | null }; documents: { name: string; at: string }[]; cases: { kind: string; status: string; at: string }[]; expiresAt: string } | { ok: false };

// Public read of a shared fiscal passport: summary only, never files. Token is unguessable, expiring and revocable.
export const getPassport = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: z.string().regex(/^[a-f0-9]{36}$/) }).parse(d))
  .handler(async ({ data }): Promise<PassportView> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: p } = await supabaseAdmin.from("fiscal_passports").select("company_id, expires_at, revoked").eq("token", data.token).maybeSingle();
    if (!p || p.revoked || new Date(p.expires_at) < new Date()) return { ok: false };
    const { data: co } = await supabaseAdmin.from("companies").select("name, country_code, legal_form, tax_id").eq("id", p.company_id).maybeSingle();
    if (!co) return { ok: false };
    const { data: cs } = await supabaseAdmin.from("cases").select("id, kind, status, updated_at").eq("company_id", p.company_id).order("updated_at", { ascending: false }).limit(20);
    const ids = (cs ?? []).map((c) => c.id);
    const { data: docs } = ids.length ? await supabaseAdmin.from("case_documents").select("name, reviewed_at").in("case_id", ids).eq("review_status", "ACCEPTED").limit(50) : { data: [] };
    return {
      ok: true,
      company: { name: co.name, country: co.country_code, legalForm: co.legal_form, taxId: co.tax_id },
      documents: (docs ?? []).map((d) => ({ name: d.name, at: d.reviewed_at ?? "" })),
      cases: (cs ?? []).map((c) => ({ kind: c.kind, status: c.status, at: c.updated_at })),
      expiresAt: p.expires_at,
    };
  });
