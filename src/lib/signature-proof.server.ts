import { decode } from 'fast-png';

// The in-app pad has a fixed 600×180 RGBA canvas. Validate before decompression.
export async function validateSignaturePng(bytes: Uint8Array): Promise<string> {
  if (bytes.length < 45 || bytes.length > 1024 * 1024 || ![137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v)) throw new Error('Signature PNG invalide');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(8) !== 13 || String.fromCharCode(...bytes.slice(12,16)) !== 'IHDR' || view.getUint32(16) !== 600 || view.getUint32(20) !== 180
    || bytes[24] !== 8 || bytes[25] !== 6 || bytes[26] !== 0 || bytes[27] !== 0 || bytes[28] !== 0) throw new Error('Dimensions ou format de signature invalides');
  const parts: Uint8Array[] = [];
  let offset = 8, chunks = 0, ended = false;
  while (offset + 12 <= bytes.length && ++chunks <= 100) {
    const length = view.getUint32(offset), end = offset + 12 + length;
    if (end > bytes.length) throw new Error('Signature tronquée');
    const type = String.fromCharCode(...bytes.slice(offset + 4, offset + 8));
    if (!['IHDR','IDAT','IEND','sRGB','gAMA','pHYs','cHRM'].includes(type)) throw new Error('Contenu PNG non autorisé');
    if (type === 'IHDR' && offset !== 8) throw new Error('En-tête PNG dupliqué');
    if (type === 'IEND' && length !== 0) throw new Error('Fin PNG invalide');
    if (type === 'IDAT') parts.push(bytes.slice(offset + 8, offset + 8 + length));
    offset = end;
    if (type === 'IEND') { ended = true; break; }
  }
  if (!ended || offset !== bytes.length || parts.length === 0) throw new Error('Signature PNG incomplète');
  const compressed = new Uint8Array(parts.reduce((n,p) => n + p.length, 0));
  let write = 0; for (const p of parts) { compressed.set(p, write); write += p.length; }
  // Stream with an output ceiling before using the image library; reject zip bombs.
  const body = new Response(compressed).body;
  if (!body) throw new Error('Signature décompressée invalide');
  const reader = body.pipeThrough(new DecompressionStream('deflate')).getReader();
  const expected = (600 * 4 + 1) * 180;
  let total = 0;
  try {
    while (true) {
      const next = await reader.read(); if (next.done) break;
      total += next.value.length;
      if (total > expected) { await reader.cancel(); throw new Error('Signature décompressée trop volumineuse'); }
    }
  } finally { reader.releaseLock(); }
  if (total !== expected) throw new Error('Signature décompressée invalide');
  const image = decode(bytes, { checkCrc: true });
  let ink = 0;
  for (let i = 0; i < image.data.length; i += 4) {
    const r = image.data[i], g = image.data[i+1], b = image.data[i+2], a = image.data[i+3];
    if (r !== undefined && g !== undefined && b !== undefined && a !== undefined && a > 32 && Math.min(r,g,b) < 220) ink++;
  }
  if (ink < 10) throw new Error('La signature est vide');
  const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
}