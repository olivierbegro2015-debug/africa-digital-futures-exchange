import type { AuthChangeEvent } from '@supabase/supabase-js';

export function shouldClearSessionCache(previous: string | null, next: string | null, event: AuthChangeEvent): boolean {
  if (event === 'INITIAL_SESSION') return false;
  return event === 'SIGNED_OUT' || previous !== next;
}