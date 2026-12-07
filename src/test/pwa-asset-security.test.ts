import { afterEach, expect, it, vi } from 'vitest';
import { matchHashedAsset, isPublicOfflinePath } from '@/lib/pwa-policy';
afterEach(() => vi.unstubAllGlobals());
function match(path: string) {
  vi.stubGlobal('self', { location: { origin: 'https://dfe.legalisafrica1.com' } });
  return matchHashedAsset({ url: new URL(path, 'https://dfe.legalisafrica1.com') });
}
it.each(['/assets/index-Abcd1234.js','/assets/photo-Abcd_123.png','/assets/main.aBcDeF12.css','/assets/component-Ab-cD123.js'])('permits only bundled hashed assets %s', path => expect(match(path)).toBe(true));
it.each(['/assets/main.js','/assets/x-123.js','/assets/a/b-Abcd1234.js','/api/public/file.png','/assets/a-Abcd1234.js?private=1','https://evil.example/assets/index-Abcd1234.js', '/assets/a-'+'x-'.repeat(100000)+'bad'])('rejects unsafe or oversized asset path', path => expect(match(path)).toBe(false));
it('retains a self-contained matcher when Workbox serializes it', () => {
  vi.stubGlobal('self', { location: { origin: 'https://dfe.legalisafrica1.com' } });
  const serialized = new Function(`return (${matchHashedAsset.toString()})`)() as typeof matchHashedAsset;
  expect(serialized({ url: new URL('https://dfe.legalisafrica1.com/assets/index-Abcd1234.js') })).toBe(true);
  expect(serialized({ url: new URL('https://dfe.legalisafrica1.com/assets/'+ 'x-'.repeat(100000)+'bad') })).toBe(false);
});
it.each(['/paiements','/back-office/paiements'])('never caches payment records %s', path => expect(isPublicOfflinePath(path)).toBe(false));