import { z } from 'zod';

export const WORKSHEET_BACKUP_LIMIT = 5 * 1024 * 1024;
const text = z.string().max(20000);
const timestamp = z.string().datetime({ offset: true });
const numericInput = z.string().max(20).refine(value => value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0), 'Angka tidak valid');
export const worksheetSettingsSchema = z.object({
  personalRooms: numericInput.optional(), sharing: numericInput.optional(), markup: numericInput.optional(),
  tlPeople: numericInput.optional(), tlDays: numericInput.optional(), buses: numericInput.optional(), busDays: numericInput.optional(),
  mcMen: numericInput.optional(), mcWomen: numericInput.optional(), selectedIds: z.array(z.string().uuid()).max(10000).optional(),
}).strict();
export type WorksheetSettings = z.infer<typeof worksheetSettingsSchema>;
const priceSchema = z.object({
  id: z.string().uuid(), sort_order: z.number().int(), category: text, item: text, details: text,
  price: z.number().finite().nonnegative().nullable(), unit: text, notes: text, created_at: timestamp, updated_at: timestamp,
}).strict();
const packageSchema = z.object({
  id: z.string().uuid(), name: text, client: text, pax: z.number().int().positive(), total: z.number().finite().nonnegative(),
  facilities: z.array(text).max(10000), access_hash: z.string().regex(/^[a-f0-9]{64}$/), active: z.boolean(), created_at: timestamp,
  options: z.array(z.object({ label: text, dates: text, total: z.number().finite().nonnegative(), facilities: z.array(text).max(200) }).strict()).max(3).optional(),
}).strict();
export const worksheetBackupSchema = z.object({
  format: z.literal('nempo-team-worksheet'), version: z.literal(1), createdAt: timestamp,
  prices: z.array(priceSchema).max(10000), packages: z.array(packageSchema).max(10000), settings: worksheetSettingsSchema,
}).strict().superRefine((value, context) => {
  for (const key of ['prices', 'packages'] as const) {
    if (new Set(value[key].map(row => row.id)).size !== value[key].length) context.addIssue({ code: 'custom', message: 'ID item ganda', path: [key] });
  }
});
export type WorksheetBackup = z.infer<typeof worksheetBackupSchema>;
export function parseWorksheetBackup(raw: string): WorksheetBackup {
  if (new TextEncoder().encode(raw).length > WORKSHEET_BACKUP_LIMIT) throw new Error('Berkas maksimal 5 MB.');
  try { return worksheetBackupSchema.parse(JSON.parse(raw)); }
  catch { throw new Error('Berkas bukan cadangan lembar kerja Nempo Team yang valid.'); }
}
