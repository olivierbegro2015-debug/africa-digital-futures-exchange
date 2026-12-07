import { beforeEach, expect, it, vi } from 'vitest';
const m=vi.hoisted(() => ({ caseRead:vi.fn(), signatureRead:vi.fn(), hash:vi.fn(), approve:vi.fn(), privileged:vi.fn() }));
vi.mock('@tanstack/react-start',()=>({ createServerFn:()=> {
  let validator:(input:unknown)=>unknown=x=>x;
  const chain={middleware:()=>chain,inputValidator:(fn:typeof validator)=>{validator=fn;return chain;},handler:(fn:(arg:unknown)=>unknown)=>async(arg:{data:unknown;context:unknown})=>fn({...arg,data:validator(arg.data)})};return chain;
} }));
vi.mock('@/integrations/supabase/auth-middleware',()=>({requireSupabaseAuth:{}}));
vi.mock('@/lib/signature-proof.server',()=>({validateSignaturePng:m.hash}));
vi.mock('@/integrations/supabase/client.server',()=>{m.privileged();return {supabaseAdmin:{}};});
import { signAndApproveCase } from '@/lib/signature.functions';
const owner='fictitious-owner', caseId='a0000000-0000-4000-8000-000000000001', signatureId='a0000000-0000-4000-8000-000000000002';
const signature={user_id:owner,case_id:caseId,signature_path:`${owner}/${caseId}/signature-${signatureId}.png`,file_sha256:'a'.repeat(64),server_verified_at:'2026-12-07T12:00:00Z',signer_name:'Fictitious signer'};
const data={caseId,signatureId,signer:'Fictitious signer',pngBase64:'AAAA'.repeat(20),consent:true};
function context(){return {userId:owner,supabase:{from:(table:string)=>{const b={select:()=>b,eq:()=>b,single:m.caseRead,maybeSingle:m.signatureRead};if(table!=='cases'&&table!=='case_signatures')throw new Error('Unexpected table');return b;},rpc:m.approve}};}
const call=signAndApproveCase as unknown as (arg:unknown)=>Promise<unknown>;
beforeEach(()=>{Object.values(m).forEach(v=>v.mockReset());m.caseRead.mockResolvedValue({data:{user_id:owner,status:'AWAITING_CLIENT_APPROVAL',country_code:'ci'},error:null});m.signatureRead.mockResolvedValue({data:signature,error:null});m.hash.mockResolvedValue('a'.repeat(64));m.approve.mockResolvedValue({error:null});});
it('denies another owner before image processing or privileged writes',async()=>{m.caseRead.mockResolvedValue({data:{user_id:'other'},error:null});await expect(call({data,context:context()})).rejects.toThrow('introuvable');expect(m.hash).not.toHaveBeenCalled();expect(m.privileged).not.toHaveBeenCalled();});
it.each([{user_id:'other'},{case_id:'other'},{file_sha256:'b'.repeat(64)},{server_verified_at:null},{signer_name:'Changed signer'}])('rejects an altered stored signature identity or proof',async change=>{m.signatureRead.mockResolvedValue({data:{...signature,...change},error:null});await expect(call({data,context:context()})).rejects.toThrow('différente');expect(m.approve).not.toHaveBeenCalled();expect(m.privileged).not.toHaveBeenCalled();});
it('retries approval using the same verified signature without another write',async()=>{await expect(call({data,context:context()})).resolves.toEqual({status:'READY_TO_SUBMIT'});expect(m.approve).toHaveBeenCalledWith('client_approve_case',{_case_id:caseId});expect(m.privileged).not.toHaveBeenCalled();});
it('returns idempotently after the same signed request was already approved',async()=>{m.caseRead.mockResolvedValue({data:{user_id:owner,status:'READY_TO_SUBMIT',country_code:'ci'},error:null});await expect(call({data,context:context()})).resolves.toEqual({status:'READY_TO_SUBMIT'});expect(m.approve).not.toHaveBeenCalled();});