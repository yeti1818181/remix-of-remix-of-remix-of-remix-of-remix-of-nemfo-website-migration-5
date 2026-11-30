import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { parseWorksheetBackup } from './team-worksheet-backup';

export const listWorksheetBackups = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: manager, error: roleError } = await context.supabase.rpc('is_team_manager');
    if (roleError) throw new Error('Hak akses belum dapat diperiksa.');
    if (!manager) return { manager: false, backups: [] };
    const { data, error } = await context.supabase.from('team_worksheet_backups').select('id, created_at, reason').order('created_at', { ascending: false }).limit(50);
    if (error) throw new Error('Cadangan belum dapat dimuat.');
    return { manager: true, backups: data ?? [] };
  });

export const downloadWorksheetBackup = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ id: z.string().uuid().optional() }).parse(input))
  .handler(async ({ context, data }) => {
    let id = data.id;
    if (!id) {
      const result = await context.supabase.rpc('create_team_worksheet_backup');
      if (result.error || !result.data) throw new Error('Cadangan hanya dapat dibuat pengelola tim.');
      id = result.data;
    }
    const result = await context.supabase.from('team_worksheet_backups').select('payload').eq('id', id).single();
    if (result.error) throw new Error('Cadangan tidak tersedia atau akses ditolak.');
    return parseWorksheetBackup(JSON.stringify(result.data.payload));
  });

export const restoreWorksheetBackup = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => z.object({ file: z.string().max(5 * 1024 * 1024) }).parse(input))
  .handler(async ({ context, data }) => {
    const document = parseWorksheetBackup(data.file);
    const { error } = await context.supabase.rpc('restore_team_worksheet_backup', { document });
    if (error) throw new Error('Pemulihan gagal. Data sebelumnya tetap utuh; periksa hak pengelola dan isi cadangan.');
    return { prices: document.prices.length, packages: document.packages.length };
  });

/** Explicit access to the approved portable recovery file; never seeds on page load. */
export const readBundledWorksheetRecovery = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: manager, error } = await context.supabase.rpc('is_team_manager');
    if (error || !manager) throw new Error('Pengelola tim diperlukan.');
    const { default: snapshot } = await import('../../database/team-worksheet-recovery.json');
    return parseWorksheetBackup(JSON.stringify(snapshot));
  });
