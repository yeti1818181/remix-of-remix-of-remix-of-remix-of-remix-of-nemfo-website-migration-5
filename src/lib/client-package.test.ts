import { describe, expect, it } from 'vitest';
import { packageFacilities, packageSellingTotal } from './client-package';

const rows = [
  { id: 'rafting', category: 'Aktivitas', item: 'Rafting', details: 'Arung jeram Garut', price: 250_000, unit: 'per pax' },
  { id: 'tl', category: 'Operasional', item: 'TL', details: 'Tour leader', price: 250_000, unit: 'per orang per hari' },
];
const crew = { people: 6, days: 3 };
const mc = { men: 1, women: 1 };
describe('client package pricing', () => {
  it('uses the total marked up selling price for 150 pax and crew payroll', () => {
    expect(packageSellingTotal(rows, 150, crew, mc, 10)).toBe(46_200_000);
  });
  it('exports full service descriptions and quantities but no unit price or markup', () => {
    const facilities = packageFacilities(rows, 150, crew, mc);
    expect(facilities).toEqual(['Rafting — Arung jeram Garut (150 peserta)', 'Pendampingan tour leader (6 orang selama 3 hari)']);
    expect(facilities.join(' ')).not.toContain('250000');
  });
  it('blocks a final quote with selected unpriced services rather than quoting zero', () => {
    expect(() => packageSellingTotal([...rows, { id: 'hotel', category: 'Akomodasi', item: 'Hotel', details: 'Sabda Alam', price: null, unit: '' }], 150, crew, mc, 10)).toThrow('Isi harga');
  });
});