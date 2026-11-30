import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { clientHotelRecovery } from './client-hotel-recovery.server';
import { parseWorksheetBackup } from './team-worksheet-backup';
import { packageSellingTotal } from './client-package';

const snapshot = parseWorksheetBackup(readFileSync('database/team-worksheet-recovery.json', 'utf8'));

describe('owner-approved hotel recovery', () => {
  for (const [hotel, expected] of [['Sabda Alam', 288006000], ['Danau Dariza', 331070460], ['Cahaya Villa', 457740000]] as const) {
    it(`${hotel} retains the approved client total and worksheet math`, () => {
      const selected = new Set(snapshot.settings.selectedIds);
      const rows = snapshot.prices.filter(row => selected.has(row.id) && (!row.category.startsWith('Akomodasi') || row.category === `Akomodasi · ${hotel}`));
      expect(packageSellingTotal(rows, 150, { people: 6, days: 3 }, { men: 1, women: 0 }, 20, { buses: 3, days: 3 })).toBe(expected);
      expect(clientHotelRecovery.options?.find(option => option.label === hotel)?.total).toBe(expected);
    });
  }
  it('Sabda offer retains the updated quotation base total', () => {
    expect(snapshot.prices.filter(row => row.category === 'Akomodasi · Sabda Alam').reduce((sum, row) => sum + (row.price ?? 0), 0)).toBe(112755000);
  });
  it('includes only one entertainment and the simple decoration in selected prices', () => {
    const selected = snapshot.prices.filter(row => snapshot.settings.selectedIds?.includes(row.id));
    expect(selected.filter(row => ['Band','Bajidor Etnik','Dangdut','Akustik'].includes(row.item)).map(row => row.price)).toEqual([6000000]);
    expect(selected.filter(row => row.item.startsWith('Dekorasi')).map(row => row.price)).toEqual([2500000]);
  });
});