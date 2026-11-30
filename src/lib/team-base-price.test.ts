import { describe, expect, it } from 'vitest';
import {
  applyMarkup,
  basePriceMultiplierLabel,
  basePriceSubtotal,
  basePriceRowSubtotal,
  crewCount,
  isDecorationItem,
  isEntertainmentItem,
  isPerPaxUnit,
  isPerPersonPerDayUnit,
  TEAM_MC_FORMATIONS,
  selectedBasePriceTotal,
} from './team-workspace';

describe('basePriceSubtotal', () => {
  it('charges non-legrest big buses at 4,750,000 each per day for three buses over three days, not per pax', () => {
    expect(basePriceSubtotal(4_750_000, 'per bus per hari', 150)).toBe(14_250_000);
    expect(basePriceSubtotal(4_750_000, 'per bus per hari', 200, undefined, { buses: 3, days: 2 })).toBe(28_500_000);
    expect(basePriceSubtotal(4_750_000, 'per bus per hari', 150, undefined, { buses: 3, days: 3 })).toBe(42_750_000);
  });
  it.each(TEAM_MC_FORMATIONS)('calculates MC formation $id per person instead of 150 pax', formation => {
    const quantities: Record<string, number> = { 'pria-2': 2, 'pria-wanita': 2, 'wanita-2': 2, 'pria-1': 1, 'wanita-1': 1 };
    expect(basePriceRowSubtotal({ item: 'MC', price: 500_000, unit: '' }, 150, undefined, formation)).toBe(500_000 * Number(quantities[formation.id]));
  });

  it('uses custom MC quantity in totals and markup without changing TL payroll', () => {
    const rows = [{ id: 'mc', item: 'MC', price: 500_000, unit: 'per orang' }, { id: 'tl', item: 'TL', price: 250_000, unit: 'per orang per hari' }];
    const total = selectedBasePriceTotal(rows, new Set(['mc', 'tl']), 150, { people: 6, days: 3 }, { men: 2, women: 1 });
    expect(total).toBe(6_000_000);
    expect(applyMarkup(total, 10)).toBe(6_600_000);
  });

  it('allows no MC and keeps an empty MC price empty', () => {
    expect(basePriceRowSubtotal({ item: 'MC', price: 500_000, unit: '' }, 150, undefined, { men: 0, women: 0 })).toBe(0);
    expect(basePriceRowSubtotal({ item: 'MC', price: null, unit: '' }, 150, undefined, { men: 1, women: 1 })).toBeNull();
  });
  it('multiplies per pax and per orang items by 150 pax', () => {
    expect(isPerPaxUnit('per pax')).toBe(true);
    expect(isPerPaxUnit('per orang')).toBe(true);
    expect(basePriceSubtotal(250_000, 'per pax', 150)).toBe(37_500_000);
    expect(basePriceSubtotal(150_000, 'per pax', 150)).toBe(22_500_000);
    expect(basePriceSubtotal(40_000, 'per orang', 150)).toBe(6_000_000);
  });

  it('keeps paket, per hari, and empty unit at 1x base price', () => {
    expect(basePriceSubtotal(5_000_000, 'paket', 150)).toBe(5_000_000);
    expect(basePriceSubtotal(250_000, 'per hari', 150)).toBe(250_000);
    expect(basePriceSubtotal(500_000, '', 150)).toBe(500_000);
  });

  it('returns null when price is empty', () => {
    expect(basePriceSubtotal(null, 'per pax', 150)).toBeNull();
  });

  it('counts tour leader rows per person per day, not per pax', () => {
    expect(isPerPersonPerDayUnit('per orang per hari')).toBe(true);
    expect(isPerPaxUnit('per orang per hari')).toBe(false);
    expect(basePriceSubtotal(250_000, 'per orang per hari', 150, { people: 6, days: 3 })).toBe(4_500_000);
    expect(basePriceSubtotal(250_000, 'per orang per hari', 150, { people: 7, days: 3 })).toBe(5_250_000);
    expect(basePriceSubtotal(250_000, 'per orang per hari', 150, { people: 6, days: 4 })).toBe(6_000_000);
  });

  it('falls back to 6 tour leaders for 3 days when the numbers are blank', () => {
    expect(crewCount({})).toEqual({ people: 6, days: 3 });
    expect(crewCount({ people: Number.NaN, days: 0 })).toEqual({ people: 6, days: 3 });
    expect(basePriceSubtotal(250_000, 'per orang per hari', 150)).toBe(4_500_000);
  });

  it('labels how each row was multiplied', () => {
    expect(basePriceMultiplierLabel('per orang per hari', 150, { people: 6, days: 3 })).toBe('6 orang × 3 hari');
    expect(basePriceMultiplierLabel('per pax', 150)).toBe('× 150 pax');
    expect(basePriceMultiplierLabel('paket', 150)).toBeNull();
  });

  it('identifies entertainment options and sums only selected rows', () => {    expect(isEntertainmentItem('Gala Dinner', 'Band')).toBe(true);
    expect(isEntertainmentItem('Gala Dinner', 'Bajidor Etnik')).toBe(true);
    expect(isEntertainmentItem('Gala Dinner', 'Dangdut')).toBe(true);
    expect(isEntertainmentItem('Hiburan', 'Akustik')).toBe(true);
    expect(isEntertainmentItem('Aktivitas', 'Rafting')).toBe(false);

    const rows = [
      { id: 'rafting', price: 250_000, unit: 'per pax' },
      { id: 'band', price: 6_000_000, unit: 'paket' },
      { id: 'akustik', price: 3_000_000, unit: 'paket' },
    ];
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'band']), 150)).toBe(43_500_000);
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'akustik']), 150)).toBe(40_500_000);
  });

  it('treats decoration as a one-of choice at its flat package price', () => {
    expect(isDecorationItem('Gala Dinner', 'Dekorasi Simpel')).toBe(true);
    expect(isDecorationItem('Gala Dinner', 'Dekorasi Oke')).toBe(true);
    expect(isDecorationItem('Gala Dinner', 'Band')).toBe(false);
    expect(isDecorationItem('Aktivitas', 'Rafting')).toBe(false);
    expect(isEntertainmentItem('Gala Dinner', 'Dekorasi Simpel')).toBe(false);

    const rows = [
      { id: 'rafting', item: 'Rafting', price: 250_000, unit: 'per pax' },
      { id: 'simpel', item: 'Dekorasi Simpel', price: 2_500_000, unit: 'paket' },
      { id: 'oke', item: 'Dekorasi Oke', price: 5_000_000, unit: 'paket' },
    ];
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'simpel']), 150)).toBe(40_000_000);
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'oke']), 150)).toBe(42_500_000);
    expect(selectedBasePriceTotal(rows, new Set(['rafting']), 150)).toBe(37_500_000);
    expect(applyMarkup(42_500_000, 10)).toBe(46_750_000);
  });

  it('includes tour leader payroll in the selected total', () => {
    const rows = [
      { id: 'rafting', price: 250_000, unit: 'per pax' },
      { id: 'tl', price: 250_000, unit: 'per orang per hari' },
    ];
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'tl']), 150, { people: 6, days: 3 })).toBe(42_000_000);
    expect(selectedBasePriceTotal(rows, new Set(['rafting']), 150, { people: 6, days: 3 })).toBe(37_500_000);
  });

  it('applies markup percentage to subtotal and preserves null', () => {
    expect(applyMarkup(37_500_000, 10)).toBe(41_250_000);
    expect(applyMarkup(6_000_000, 15)).toBe(6_900_000);
    expect(applyMarkup(5_000_000, 0)).toBe(5_000_000);
    expect(applyMarkup(null, 10)).toBeNull();
  });
});
