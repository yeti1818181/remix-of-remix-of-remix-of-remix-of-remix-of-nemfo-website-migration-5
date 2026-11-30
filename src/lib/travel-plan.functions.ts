import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { ClientPackage } from './client-package';

/** Returns a client travel plan only when its access code matches, so plans and prices never ship to browsers. */
export const openTravelPlan = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => z.object({ code: z.string().max(40) }).parse(data))
  .handler(async ({ data }) => {
    const { createClient } = await import('@supabase/supabase-js');
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error('Layanan belum tersedia.');
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } } });
    const { data: packages, error } = await client.rpc('open_team_client_package', { code: data.code.trim() });
    if (error) throw new Error('Paket belum dapat dibuka.');
    const saved = packages?.[0];
    let clientPackage: ClientPackage | null = saved ? { id: saved.id, name: saved.name, client: saved.client, pax: saved.pax, total: Number(saved.total), facilities: saved.facilities, options: (saved.options ?? []) as ClientPackage['options'] } : null;
    const { findTravelPlan } = await import("./travel-plan-access.server");
    const plan = findTravelPlan(data.code);
    if (plan && !clientPackage) {
      // Preserve the last approved hotel offers when a remix has no saved rows.
      // Never write seed data during a public read or overwrite saved offers.
      const { clientHotelRecovery } = await import('./client-hotel-recovery.server');
      clientPackage = clientHotelRecovery;
    }
    if (!plan && !clientPackage) await new Promise(r => setTimeout(r, 500));
    return { plan, clientPackage };
  });

/** Team calculator data: client plans with costs, only for signed-in active team members. */
export const listTeamTravelPlans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("team_members").select("active").eq("user_id", context.userId).maybeSingle();
    if (error || !data?.active) throw new Error("Forbidden: bukan anggota tim aktif");
    const { listTravelPlans } = await import("./travel-plan-access.server");
    return { plans: listTravelPlans() };
  });
