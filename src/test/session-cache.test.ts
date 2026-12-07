import { expect, it } from 'vitest';
import { shouldClearSessionCache } from '@/lib/session-cache';
it('clears private cached queries when another account signs in', () => expect(shouldClearSessionCache('first-owner','second-owner','SIGNED_IN')).toBe(true));
it('clears private cached queries on sign-out, even when the last identity is unknown', () => {
  expect(shouldClearSessionCache('first-owner',null,'SIGNED_OUT')).toBe(true);
  expect(shouldClearSessionCache(null,null,'SIGNED_OUT')).toBe(true);
});
it('does not erase initial server-loaded public data when the existing session is discovered', () => expect(shouldClearSessionCache(null,'first-owner','INITIAL_SESSION')).toBe(false));
it('does not clear on a same-account session refresh', () => expect(shouldClearSessionCache('first-owner','first-owner','SIGNED_IN')).toBe(false));
it('clears on an identity change during an account update', () => expect(shouldClearSessionCache('first-owner','second-owner','USER_UPDATED')).toBe(true));