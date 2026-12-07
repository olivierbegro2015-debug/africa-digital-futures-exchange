import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAnalyzeDocument } from "./security-input";

export type AiCheck = { status: "ok" | "warning" | "unreadable" | "manual" | "error"; summary: string; fields: { label: string; value: string }[] };

const schema = {
  type: "object", additionalProperties: false, required: ["status", "summary", "fields"],
  properties: {
    status: { type: "string", enum: ["ok", "warning", "unreadable"] },
    summary: { type: "string" },
    fields: { type: "array", items: { type: "object", additionalProperties: false, required: ["label", "value"], properties: { label: { type: "string" }, value: { type: "string" } } } },
  },
};

// Reads an uploaded image with AI: proposes key data and flags problems. Never decides acceptance.
export const analyzeDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ docId: z.string().uuid(), expected: z.string().max(200).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: doc, error: readError } = await context.supabase.from("case_documents").select("id, user_id, name, storage_path").eq("id", data.docId).eq("user_id", context.userId).maybeSingle();
    if (readError || !doc || !canAnalyzeDocument(doc.user_id, context.userId)) throw new Error("Not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const save = async (check: AiCheck) => {
      const { data: saved, error } = await supabaseAdmin.from("case_documents").update({ ai_check: check }).eq("id", doc.id).eq("user_id", context.userId).select("id").single();
      if (error || !saved) throw new Error("Document check save failed");
      return check;
    };
    const file = await context.supabase.storage.from("case-documents").download(doc.storage_path);
    if (file.error) return save({ status: "error", summary: "Fichier inaccessible.", fields: [] });
    const type = file.data.type;
    if (!type.startsWith("image/")) return save({ status: "manual", summary: "PDF : lecture par l’équipe.", fields: [] });
    const bytes = new Uint8Array(await file.data.arrayBuffer());
    let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const url = `data:${type};base64,${btoa(bin)}`;
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: "Tu assistes un cabinet fiscal africain. Lis la pièce d'un dossier d'immatriculation fiscale. Réponds en français. status=unreadable si illisible/flou/coupé, warning si incohérente avec la pièce attendue, expirée ou incomplète, sinon ok. summary: une phrase. fields: infos clés (nom, numéro, dates, adresse). Tu proposes, l'équipe décide.",
        input: [{ role: "user", content: [{ type: "input_text", text: `Pièce attendue : ${data.expected ?? "non précisée"}. Fichier : ${doc.name}` }, { type: "input_image", image_url: url, detail: "auto" }] }],
        text: { format: { type: "json_schema", name: "doc_check", schema, strict: true } },
      });
      let out = "";
      for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
      const parsed = JSON.parse(out) as AiCheck;
      return save({ status: parsed.status, summary: parsed.summary.slice(0, 500), fields: parsed.fields.slice(0, 12) });
    } catch (e) {
      console.error("analyzeDocument", e);
      return save({ status: "error", summary: "Lecture automatique indisponible, l’équipe vérifiera.", fields: [] });
    }
  });
