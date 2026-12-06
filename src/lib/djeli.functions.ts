import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const msg = z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) });

// DJELI: explains procedures and proposes; never takes official tax decisions.
export const askDjeli = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ messages: z.array(msg).min(1).max(12), page: z.string().max(200), country: z.string().max(60).optional() }).parse(d))
  .handler(async ({ data }) => {
    const { streamResponse } = await import("@lovable.dev/ai-gateway");
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: `Tu es DJELI, l'assistant fiscal d'E-DFE (cabinet LEGALIS AFRICA). Réponds dans la langue de l'utilisateur, simplement et brièvement. Tu expliques les démarches d'identification fiscale (DFE, NCC, IFU, NINEA…), les pièces, les étapes et les délais indicatifs. Tu proposes, tu ne décides jamais : précise que les informations sont indicatives et que l'administration fiscale seule délivre les documents officiels. Ne promets jamais une approbation. Rappelle que le canal officiel gratuit existe. Les honoraires LEGALIS AFRICA sont distincts des frais officiels. Page actuelle : ${data.page}.${data.country ? ` Pays : ${data.country}.` : ""}`,
        input: data.messages.map((m) => m.role === "user" ? { role: "user" as const, content: m.content } : { role: "assistant" as const, content: m.content }),
      });
      let out = "";
      for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
      return { ok: true as const, text: out };
    } catch (e) {
      console.error("askDjeli", e);
      return { ok: false as const, text: "DJELI est momentanément indisponible. Réessayez dans un instant." };
    }
  });
