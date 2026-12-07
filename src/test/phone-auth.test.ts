import { expect, it, vi } from 'vitest';
import { confirmPhoneCode, normalizePhone, phoneProviderEnabled, requestPhoneCode, type PhoneAuthClient } from '@/lib/phone-auth';
function client(){return {signInWithOtp:vi.fn(),verifyOtp:vi.fn()};}
it('normalizes a CI national mobile number using its country nomenclature',()=>{expect(normalizePhone('07 01 02 03 04','ci')).toBe('+2250701020304');});
it('does not infer a country when an international number lacks a prefix',()=>{expect(normalizePhone('0701020304',null)).toBeNull();});
it('rejects invalid and unbounded phone input',()=>{expect(normalizePhone('not a phone','ci')).toBeNull();expect(normalizePhone('0'.repeat(61),'ci')).toBeNull();});
it('requires explicit provider readiness and never requests a code while SMS is disabled',async()=>{
 const a=client();await expect(requestPhoneCode(a as PhoneAuthClient,'0701020304','ci',false,false)).rejects.toThrow();expect(a.signInWithOtp).not.toHaveBeenCalled();
});
it('requests SMS only and does not silently create an account during sign-in',async()=>{
 const a=client();a.signInWithOtp.mockResolvedValue({error:null});expect(await requestPhoneCode(a as PhoneAuthClient,'0701020304','ci',false,true)).toBe('+2250701020304');
 expect(a.signInWithOtp).toHaveBeenCalledWith({phone:'+2250701020304',options:{channel:'sms',shouldCreateUser:false}});
});
it('never considers an unverified phone or an empty session authenticated',async()=>{
 const a=client();a.verifyOtp.mockResolvedValue({error:null,data:{user:null,session:null}});await expect(confirmPhoneCode(a as PhoneAuthClient,'+2250701020304','123456')).rejects.toThrow();
});
it('uses native SMS verification and leaves expired-code retries explicit',async()=>{
 const a=client();a.verifyOtp.mockResolvedValue({error:{message:'Expired fictional code'},data:{user:null,session:null}});await expect(confirmPhoneCode(a as PhoneAuthClient,'+2250701020304','123456')).rejects.toThrow();
 expect(a.verifyOtp).toHaveBeenCalledTimes(1);expect(a.verifyOtp).toHaveBeenCalledWith({phone:'+2250701020304',token:'123456',type:'sms'});expect(a.signInWithOtp).not.toHaveBeenCalled();
});
it('accepts only the explicit public phone provider flag',()=>{
 expect(phoneProviderEnabled({external:{phone:true}})).toBe(true);expect(phoneProviderEnabled({external:{phone:false}})).toBe(false);expect(phoneProviderEnabled({phone:true})).toBe(false);expect(phoneProviderEnabled(null)).toBe(false);
});