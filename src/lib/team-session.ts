import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { hasTeamAccess } from './team-login';

type TeamIdentity = { id: string; name: string; username: string };
type TeamSession = { ready: boolean; member: TeamIdentity | null };
const initial: TeamSession = { ready: false, member: null };
let snapshot = initial;
const listeners = new Set<() => void>();
let unsubscribeAuth: (() => void) | undefined;
let generation = 0;

export async function refreshTeamSession() {
  const current = ++generation;
  let member: TeamIdentity | null = null;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const [membership, profile] = await Promise.all([
        supabase.from('team_members').select('active').eq('user_id', user.id).maybeSingle(),
        supabase.from('profiles').select('username, display_name').eq('id', user.id).maybeSingle(),
      ]);
      if (hasTeamAccess(membership.data) && profile.data) {
        member = { id: user.id, name: profile.data.display_name, username: profile.data.username };
      }
    }
  } catch { /* Failed validation never grants team access. */ }
  if (current !== generation) return;
  snapshot = { ready: true, member };
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!unsubscribeAuth) {
    const { data } = supabase.auth.onAuthStateChange(event => {
      if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) {
        setTimeout(() => { void refreshTeamSession(); }, 0);
      }
    });
    unsubscribeAuth = () => data.subscription.unsubscribe();
    void refreshTeamSession();
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      unsubscribeAuth?.();
      unsubscribeAuth = undefined;
    }
  };
}

export function useTeamSession() {
  return useSyncExternalStore(subscribe, () => snapshot, () => initial);
}