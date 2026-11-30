import { describe, expect, it } from 'vitest';
import { basePriceSubtotal, packageParticipantCount } from './team-workspace';

describe('general package allocation', () => {
  it('counts six personal rooms and 144 sharing participants as 150 participants', () => {
    expect(packageParticipantCount(6, 144)).toBe(150);
  });
  it('uses the allocation for per-pax multipliers without changing bus or TL quantities', () => {
    const pax = packageParticipantCount(6, 140);
    expect(pax).toBe(146);
    expect(basePriceSubtotal(250_000, 'per pax', pax)).toBe(36_500_000);
    expect(basePriceSubtotal(4_750_000, 'per bus per hari', pax)).toBe(14_250_000);
    expect(basePriceSubtotal(250_000, 'per orang per hari', pax)).toBe(4_500_000);
  });
});