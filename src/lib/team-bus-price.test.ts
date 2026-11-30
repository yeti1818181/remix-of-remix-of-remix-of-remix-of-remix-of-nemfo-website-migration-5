import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { packageSellingTotal, type PackageSourceRow } from './client-package';

describe('big bus quote', () => {
  const bus: PackageSourceRow = { id: 'bus', category: 'Transportasi', item: 'Big Bus non-legrest', details: 'Big bus tanpa legrest', price: 4_750_000, unit: 'per bus per hari' };
  it('saves the marked-up bus-day total using the same quantities as the worksheet', () => {
    expect(packageSellingTotal([bus], 150, { people: 6, days: 3 }, { men: 1, women: 0 }, 10, { buses: 3, days: 2 })).toBe(31_350_000);
  });
  it('includes the non-legrest daily rate in remix restoration without pricing legrest', () => {
    const seed = readFileSync('database/team-base-prices-content.sql', 'utf8');
    const row = seed.split('\n').find(line => line.includes("(1, 'Transportasi'"));
    expect(row?.match(/(\d+)::numeric/)?.[1]).toBe('4750000');
    expect(row).toContain("'per bus per hari'");
    expect(seed).toContain("'Bus dengan legrest', NULL::numeric");
  });
});