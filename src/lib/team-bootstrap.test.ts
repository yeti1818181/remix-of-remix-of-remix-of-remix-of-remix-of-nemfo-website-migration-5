import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  upsert: vi.fn(),
  createUser: vi.fn(),
}));

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
  }),
}));
vi.mock('@/integrations/supabase/client.server', () => ({
  supabaseAdmin: {
    from: () => ({ select: mocks.select, upsert: mocks.upsert }),
    auth: { admin: { createUser: mocks.createUser } },
  },
}));

import { ensureConfiguredTeamAccount } from './team-bootstrap.functions';

const invoke = ensureConfiguredTeamAccount as unknown as (input: { data: { password: string } }) => Promise<{ ok: boolean }>;
// Fictional credentials only; real credentials never belong in tests.
const input = { data: { password: 'fictional-test-credential' } };

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('NEMPO_TEAM_BOOTSTRAP_PASSWORD', input.data.password);
  mocks.select.mockResolvedValue({ count: 0, error: null });
  mocks.createUser.mockResolvedValue({ data: { user: { id: 'test-user' } }, error: null });
  mocks.upsert.mockResolvedValue({ error: null });
});
afterEach(() => vi.unstubAllEnvs());

describe('configured team access', () => {
  it('rejects arbitrary passwords before privileged account access', async () => {
    expect(await invoke({ data: { password: 'another-fictional-password' } })).toEqual({ ok: false });
    expect(mocks.select).not.toHaveBeenCalled();
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
  it('does not allow provisioning when the server credential is absent', async () => {
    vi.stubEnv('NEMPO_TEAM_BOOTSTRAP_PASSWORD', '');
    expect(await invoke(input)).toEqual({ ok: false });
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
  it('creates only nempoteam with manager access, never admin', async () => {
    expect(await invoke(input)).toEqual({ ok: true });
    expect(mocks.createUser).toHaveBeenCalledWith({ email: 'nempoteam@nempo.id', password: input.data.password, email_confirm: true });
    expect(mocks.upsert).toHaveBeenCalledWith({ user_id: 'test-user', role: 'manager' });
    expect(mocks.upsert).not.toHaveBeenCalledWith(expect.objectContaining({ role: 'admin' }));
  });
  it('never recreates accounts when team membership already exists', async () => {
    mocks.select.mockResolvedValue({ count: 1, error: null });
    expect(await invoke(input)).toEqual({ ok: true });
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it('fails closed when membership cannot be counted', async () => {
    mocks.select.mockResolvedValue({ count: null, error: { message: 'unavailable' } });
    await expect(invoke(input)).rejects.toThrow('Login belum tersedia');
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
  it('never overwrites an existing identity after a conflicting creation', async () => {
    mocks.createUser.mockResolvedValue({ data: { user: null }, error: { message: 'exists' } });
    expect(await invoke(input)).toEqual({ ok: false });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
});