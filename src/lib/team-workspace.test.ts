import { describe, it, expect } from 'vitest';
import { kpiProgress, payrollNet, validateTeamFile, TEAM_UPLOAD_LIMIT } from './team-workspace';
describe('team workspace calculations', () => {
  it('calculates KPI achievement from actual and target without concealing overachievement', () => {
    expect(kpiProgress(8, 10)).toBe(80);
    expect(kpiProgress(12, 10)).toBe(120);
    expect(kpiProgress(8, 0)).toBe(0);
  });
  it('calculates take-home pay and rejects invalid deductions', () => {
    expect(payrollNet(3000000, 250000, 100000)).toBe(3150000);
    expect(() => payrollNet(100, 0, 101)).toThrow();
    expect(() => payrollNet(-1, 0, 0)).toThrow();
  });
  it('permits supported files up to the private bucket limit', () => {
    expect(() => validateTeamFile({ size: TEAM_UPLOAD_LIMIT, type: 'application/pdf' })).not.toThrow();
    expect(() => validateTeamFile({ size: TEAM_UPLOAD_LIMIT + 1, type: 'application/pdf' })).toThrow();
    expect(() => validateTeamFile({ size: 1, type: 'text/html' })).toThrow();
  });
});