import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendTemplateEmail } from "./email-templates/send-email";
import { caseMailKey, caseMailMessages, type CaseMailEvent } from "./case-email";
import { findCountry } from "./countries";

// Only called after the feature's RLS-protected mutation succeeds.
export async function sendCaseMail(caseId: string, event: CaseMailEvent, eventId: string) {
  const { data: c, error } = await supabaseAdmin.from("cases").select("id,user_id,assigned_to,country_code,company_name").eq("id", caseId).single();
  if (error || !c) throw new Error("Case notification unavailable");
  if (event === "official-issued" || event === "delivered") {
    const { data: proof } = await supabaseAdmin.from("case_documents").select("id").eq("case_id", caseId).eq("doc_type", "OFFICIAL").limit(1).maybeSingle();
    if (!proof) throw new Error("Official proof required for notification");
  }
  const staffIds: string[] = [];
  if (c.assigned_to) {
    const { data: isStaff } = await supabaseAdmin.rpc("is_staff", { _user_id: c.assigned_to });
    if (isStaff) staffIds.push(c.assigned_to);
  }
  if (!staffIds.length) {
    const { data: admins } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin").order("user_id").limit(20);
    staffIds.push(...(admins ?? []).map((r) => r.user_id));
  }
  const recipients = [...new Set([c.user_id, ...staffIds])];
  const results = await Promise.allSettled(recipients.map(async (recipientId) => {
    const { data: account, error: accountError } = await supabaseAdmin.auth.admin.getUserById(recipientId);
    if (accountError || !account.user?.email) throw new Error("Recipient unavailable");
    const client = recipientId === c.user_id;
    return sendTemplateEmail("case-notification", account.user.email, {
      idempotencyKey: caseMailKey(event, eventId, recipientId),
      templateData: {
        brand: findCountry(c.country_code)?.brand ?? "E-DFE",
        ...caseMailMessages[event], company: c.company_name || "Votre entreprise",
        url: `https://africa-digital-futures-exchange.lovable.app/${client ? "dossiers" : "back-office"}/${c.id}`,
      },
    });
  }));
  for (const r of results) {
    if (r.status === "rejected") {
      const e = r.reason as { code?: string; status?: number; message?: string };
      console.error("[case-mail] send failed", { event, caseId, code: e?.code, status: e?.status, message: e?.message });
    } else if (!r.value.sent) console.warn("[case-mail] recipient suppressed", { event, caseId });
  }
  return { failed: results.filter((r) => r.status === "rejected").length };
}