import { describe, it, expect } from 'vitest';
import { teamLoginAddress, hasTeamAccess } from './team-login';

describe('team login', () => {
  it('uses the requested nempoteam ID without requiring an email', () => {
    expect(teamLoginAddress('nempoteam')).toBe('nempoteam@nempo.id');
    expect(teamLoginAddress(' NempoTeam ')).toBe('nempoteam@nempo.id');
  });
  it('does not accept an email as a team ID', () => {
    expect(() => teamLoginAddress('person@example.com')).toThrow();
  });
  it('requires active team membership rather than an admin role', () => {
    expect(hasTeamAccess({ active: true })).toBe(true);
    expect(hasTeamAccess({ active: false })).toBe(false);
    expect(hasTeamAccess(null)).toBe(false);
  });
});