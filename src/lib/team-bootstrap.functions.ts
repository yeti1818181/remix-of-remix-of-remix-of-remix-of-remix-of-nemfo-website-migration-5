import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { teamLoginAddress } from './team-login';

const FIRST_TEAM_ID = 'nempoteam';

/** Whether the one-time first team account can still be created (no team member exists yet). */
export const teamSetupOpen = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { count } = await supabaseAdmin.from('team_members').select('user_id', { count: 'exact', head: true });
  return { open: (count ?? 0) === 0, teamId: FIRST_TEAM_ID };
});

/** Creates the first shared team account as manager; refuses once any team member exists. */
export const createFirstTeamAccount = createServerFn({ method: 'POST' })
  .inputValidator((d) => z.object({ password: z.string().min(8).max(72) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { count } = await supabaseAdmin.from('team_members').select('user_id', { count: 'exact', head: true });
    if ((count ?? 0) > 0) return { ok: false, error: 'Akun tim pertama sudah dibuat.' };
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: teamLoginAddress(FIRST_TEAM_ID), password: data.password, email_confirm: true,
    });
    if (error || !created.user) { console.error(error); return { ok: false, error: 'Akun belum bisa dibuat. Coba lagi.' }; }
    const id = created.user.id;
    const steps = [
      await supabaseAdmin.from('profiles').upsert({ id, username: FIRST_TEAM_ID, display_name: 'Nempo Team' }),
      await supabaseAdmin.from('team_members').upsert({ user_id: id, active: true }),
      await supabaseAdmin.from('team_access_roles').upsert({ user_id: id, role: 'manager' }),
    ];
    const failed = steps.find((s) => s.error);
    if (failed) { console.error(failed.error); return { ok: false, error: 'Akun dibuat sebagian. Coba lagi.' }; }
    return { ok: true, error: '' };
  });
