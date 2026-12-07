import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { statusMailEvent } from "./case-email";

export const depositCaseDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ caseId: z.string().uuid(), name: z.string().min(1).max(200), path: z.string().min(1).max(500), docType: z.string().max(100).nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: c, error: caseError } = await context.supabase.from("cases").select("user_id").eq("id", data.caseId).single();
    if (caseError || c?.user_id !== context.userId || !data.path.startsWith(`${context.userId}/${data.caseId}/`) || data.docType === "OFFICIAL") throw new Error("Forbidden");
    const { data: file } = await context.supabase.storage.from("case-documents").createSignedUrl(data.path, 30);
    if (!file) throw new Error("File missing");
    const { data: doc, error } = await context.supabase.from("case_documents").insert({ case_id: data.caseId, user_id: context.userId, name: data.name, storage_path: data.path, doc_type: data.docType }).select("id").single();
    if (error || !doc) throw new Error("Document save failed");
    try {
      const { sendCaseMail } = await import("./case-mail.server");
      const result = await sendCaseMail(data.caseId, "document-deposited", doc.id);
      if (result.failed) console.warn("Case deposit notification failed", result.failed);
    } catch (e) { console.error("Case deposit notification unavailable", e instanceof Error ? e.message : e); }
    return { id: doc.id };
  });

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("staff-status"), caseId: z.string().uuid(), status: z.string().max(50), note: z.string().max(5000) }),
  z.object({ action: z.literal("request-info"), caseId: z.string().uuid(), note: z.string().trim().min(1).max(5000) }),
  z.object({ action: z.literal("issue"), caseId: z.string().uuid(), taxId: z.string().trim().min(1).max(200), path: z.string().max(500) }),
]);
export const actOnCase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => actionSchema.parse(input))
  .handler(async ({ data, context }) => {
    // RPCs verify staff/agent permissions, country scope, transitions and official proof.
    const result = data.action === "staff-status"
      ? await context.supabase.rpc("staff_set_case_status", { _case_id: data.caseId, _status: data.status, _note: data.note })
      : data.action === "request-info"
        ? await context.supabase.rpc("authority_request_info", { _case_id: data.caseId, _note: data.note })
        : await context.supabase.rpc("authority_issue", { _case_id: data.caseId, _tax_id: data.taxId, _path: data.path });
    if (result.error) throw new Error("Case action refused");
    const status = data.action === "staff-status" ? data.status : data.action === "request-info" ? "DATA_REQUIRED" : "OFFICIALLY_APPROVED";
    const event = statusMailEvent(status);
    if (!event) return { notification: "not-required" };
    try {
      const { data: logged, error } = await context.supabase.from("case_events").select("id").eq("case_id", data.caseId).eq("status", status).order("created_at", { ascending: false }).limit(1).single();
      if (error || !logged) throw new Error("Event unavailable");
      const { sendCaseMail } = await import("./case-mail.server");
      const result = await sendCaseMail(data.caseId, event, logged.id);
      if (result.failed) console.warn("Case action notification failed", result.failed);
      return { notification: result.failed ? "failed" : "sent" };
    } catch (e) {
      console.error("Case action notification unavailable", e instanceof Error ? e.message : e);
      return { notification: "failed" };
    }
  });