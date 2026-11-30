import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const seed = readFileSync('database/team-base-prices-content.sql', 'utf8');
const hotelRows = seed.split('\n').filter(line => /^\s*\(\d+,/.test(line) && line.includes("'Sabda Alam - "));

describe('Sabda Alam hotel offer', () => {
  it('keeps all twelve hotel rates assigned to Sabda Alam, separate from other hotels', () => {
    expect(hotelRows).toHaveLength(12);
    expect(hotelRows.every(line => line.includes("'Akomodasi · Sabda Alam'"))).toBe(true);
    expect(seed).toContain("'Hotel', 'Cahaya Villa', NULL::numeric");
  });

  it('restores availability on December 16, 17 and 18, 2026 for every hotel rate', () => {
    const dates = hotelRows.map(line => line.match(/Tersedia: (\d+), (\d+), (\d+) Desember (\d+)/)?.slice(1).map(Number));
    expect(dates).toHaveLength(12);
    for (const date of dates) expect(date).toEqual([16, 17, 18, 2026]);
  });
});