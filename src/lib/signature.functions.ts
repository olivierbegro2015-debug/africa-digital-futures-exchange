import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { findCountry } from './countries';

export const signAndApproveCase = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ caseId: z.string().uuid(), signatureId: z.string().uuid(), signer: z.string().trim().min(2).max(120),
    pngBase64: z.string().min(60).max(1400000).regex(/^[A-Za-z0-9+/]+={0,2}$/), consent: z.literal(true) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const c = await context.supabase.from('cases').select('user_id,status,country_code').eq('id',data.caseId).eq('user_id',context.userId).single();
    if (c.error || !c.data || c.data.user_id !== context.userId) throw new Error('Dossier introuvable');
    if (!['AWAITING_CLIENT_APPROVAL','READY_TO_SUBMIT'].includes(c.data.status)) throw new Error('Ce dossier n’attend pas de signature');
    const { validateSignaturePng } = await import('./signature-proof.server');
    const bytes = Uint8Array.from(atob(data.pngBase64), ch => ch.charCodeAt(0));
    const hash = await validateSignaturePng(bytes);
    const path = `${context.userId}/${data.caseId}/signature-${data.signatureId}.png`;
    const existing = await context.supabase.from('case_signatures').select('user_id,case_id,signature_path,file_sha256,server_verified_at,signer_name').eq('id',data.signatureId).maybeSingle();
    if (existing.error) throw new Error('Signature indisponible');
    if (existing.data && (existing.data.user_id !== context.userId || existing.data.case_id !== data.caseId || existing.data.signature_path !== path
      || existing.data.file_sha256 !== hash || !existing.data.server_verified_at || existing.data.signer_name !== data.signer)) throw new Error('Signature différente');
    if (c.data.status === 'READY_TO_SUBMIT') {
      if (!existing.data) throw new Error('Signature non retrouvée');
      return { status: 'READY_TO_SUBMIT' };
    }
    if (!existing.data) {
      const upload = await context.supabase.storage.from('case-documents').upload(path, bytes, { contentType:'image/png', upsert:false });
      if (upload.error) {
        // Lost upload response: a same-byte file can be reused, never replaced.
        const stored = await context.supabase.storage.from('case-documents').download(path);
        if (stored.error || !stored.data || stored.data.size > 1024*1024 || await validateSignaturePng(new Uint8Array(await stored.data.arrayBuffer())) !== hash) throw new Error('Signature non enregistrée');
      }
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const authority = findCountry(c.data.country_code)?.authority ?? 'l’administration';
      const ins = await supabaseAdmin.from('case_signatures').insert({ id:data.signatureId, case_id:data.caseId, user_id:context.userId,
        signer_name:data.signer, consent_text:`J’ai vérifié mon dossier et je mandate LEGALIS AFRICA pour le déposer en mon nom auprès de la ${authority}. Je signe électroniquement ce mandat.`,
        signature_path:path, file_sha256:hash, server_verified_at:new Date().toISOString() });
      if (ins.error) throw new Error('Accord non enregistré : réessayez la même signature');
    }
    const approved = await context.supabase.rpc('client_approve_case',{ _case_id:data.caseId });
    if (approved.error) throw new Error('L’accord signé n’a pas pu être confirmé : réessayez');
    return { status:'READY_TO_SUBMIT' };
  });