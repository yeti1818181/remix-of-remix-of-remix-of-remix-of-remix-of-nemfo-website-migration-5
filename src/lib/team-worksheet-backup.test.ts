import { describe, expect, it } from 'vitest';
import { parseWorksheetBackup, WORKSHEET_BACKUP_LIMIT, worksheetSettingsSchema } from './team-worksheet-backup';

const price = { id: '00000000-0000-4000-8000-000000000001', sort_order: 1, category: 'Transportasi', item: 'Big Bus non-legrest', details: 'Big bus tanpa legrest', price: 4750000, unit: 'per bus per hari', notes: '', created_at: '2026-11-30T09:00:00Z', updated_at: '2026-11-30T09:00:00Z' };
const file = () => ({ format: 'nempo-team-worksheet', version: 1, createdAt: '2026-11-30T09:00:00Z', prices: [price], packages: [], settings: { buses: '3', busDays: '3', selectedIds: [price.id] } });
describe('Cadangan lembar kerja Nempo Team', () => {
  it('mempertahankan harga dan hari bus saat dipindahkan melalui berkas', () => {
    const restored = parseWorksheetBackup(JSON.stringify(file()));
    expect(restored.prices[0]?.price).toBe(4750000);
    expect(restored.settings.busDays).toBe('3');
    expect(restored.settings.selectedIds).toEqual([price.id]);
  });
  it('mempertahankan harga kosong dan paket klien tanpa menghitung ulang total', () => {
    const restored = parseWorksheetBackup(JSON.stringify({ ...file(), prices: [{ ...price, price: null }], packages: [{ id: price.id, name: 'Paket', client: 'Klien', pax: 150, total: 148642050, facilities: ['Hotel'], access_hash: 'a'.repeat(64), active: true, created_at: price.created_at }] }));
    expect(restored.prices[0]?.price).toBeNull();
    expect(restored.packages[0]?.total).toBe(148642050);
  });
  it('menolak password dan tabel akun dalam cadangan', () => {
    expect(() => parseWorksheetBackup(JSON.stringify({ ...file(), password: 'unexpected' }))).toThrow();
    expect(() => parseWorksheetBackup(JSON.stringify({ ...file(), users: [] }))).toThrow();
  });
  it('menolak berkas rusak, versi lain dan ID ganda', () => {
    expect(() => parseWorksheetBackup('{')).toThrow();
    expect(() => parseWorksheetBackup(JSON.stringify({ ...file(), version: 2 }))).toThrow();
    expect(() => parseWorksheetBackup(JSON.stringify({ ...file(), prices: [price, price] }))).toThrow();
  });
  it('menolak harga negatif dan berkas melebihi 5 MB', () => {
    expect(() => parseWorksheetBackup(JSON.stringify({ ...file(), prices: [{ ...price, price: -1 }] }))).toThrow();
    expect(() => parseWorksheetBackup(' '.repeat(WORKSHEET_BACKUP_LIMIT + 1))).toThrow('5 MB');
  });
  it('memvalidasi pengali sebelum disimpan', () => {
    expect(worksheetSettingsSchema.safeParse({ busDays: '-3' }).success).toBe(false);
    expect(worksheetSettingsSchema.safeParse({ markup: '10', sharing: '144' }).success).toBe(true);
  });
});