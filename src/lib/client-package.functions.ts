import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { packageInputSchema, packageSellingTotal } from './client-package';

export const saveClientPackage = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => packageInputSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: member } = await context.supabase.from('team_members').select('active').eq('user_id', context.userId).maybeSingle();
    if (!member?.active) throw new Error('Akses tim diperlukan.');
    const { data: rows, error } = await context.supabase.from('team_base_prices').select('id, category, item, details, price, unit').in('id', data.selectedIds);
    if (error || !rows || rows.length !== new Set(data.selectedIds).size) throw new Error('Layanan belum dapat dibaca.');
    const total = packageSellingTotal(rows, data.pax, data.crew, data.mc, data.markup, data.bus);
    const { findTravelPlan } = await import('./travel-plan-access.server');
    if (findTravelPlan(data.code)) throw new Error('Kode sudah digunakan proposal lain.');
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.code));
    const hash = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    const { data: saved, error: saveError } = await context.supabase.from('team_client_packages').insert({ name: data.name, client: data.client, pax: data.pax, total, facilities: data.facilities, access_hash: hash }).select('id, name, client, pax, total, facilities').single();
    if (saveError) throw new Error(saveError.code === '23505' ? 'Kode sudah digunakan paket lain.' : 'Paket belum dapat disimpan.');
    return saved;
  });