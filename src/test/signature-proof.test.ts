import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { encode } from 'fast-png';
import { validateSignaturePng } from '@/lib/signature-proof.server';
beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => vi.unstubAllGlobals());
function png(width=600,height=180,ink=true) {
  const data = new Uint8Array(width*height*4);
  if (ink) for (let i=0;i<30;i++) { const offset=(50*width+40+i)*4; data[offset]=10; data[offset+1]=30; data[offset+2]=60; data[offset+3]=255; }
  return encode({ width,height,channels:4,depth:8,data });
}
it('accepts a real nonblank signature image and returns its stable digest', async () => {
  const bytes=png(); const a=await validateSignaturePng(bytes);
  expect(a).toMatch(/^[a-f0-9]{64}$/); expect(await validateSignaturePng(bytes)).toBe(a);
});
it('rejects a blank signature', async () => expect(validateSignaturePng(png(600,180,false))).rejects.toThrow('vide'));
it('rejects an oversized image header before decompression', async () => expect(validateSignaturePng(png(601,180))).rejects.toThrow('Dimensions'));
it.each([new Uint8Array(100),new Uint8Array(1024*1024+1)])('rejects invalid or oversized input bytes', async bytes => expect(validateSignaturePng(bytes)).rejects.toThrow());
it('rejects a truncated PNG', async () => expect(validateSignaturePng(png().slice(0,-5))).rejects.toThrow());
it('rejects a second header before the decoder can replace bounded dimensions', async () => {
  const p=png(), header=p.slice(8,33), bad=new Uint8Array(p.length+header.length);
  bad.set(p.slice(0,33));bad.set(header,33);bad.set(p.slice(33),33+header.length);
  await expect(validateSignaturePng(bad)).rejects.toThrow('dupliqué');
});
it('rejects trailing data after the image', async () => {
  const p=png(), bad=new Uint8Array(p.length+1); bad.set(p); await expect(validateSignaturePng(bad)).rejects.toThrow('incomplète');
});
it('limits decompressed data before image decoding, even with a tiny claimed header', async () => {
  const p=png(600,200); new DataView(p.buffer,p.byteOffset,p.byteLength).setUint32(20,180);
  await expect(validateSignaturePng(p)).rejects.toThrow('trop volumineuse');
});