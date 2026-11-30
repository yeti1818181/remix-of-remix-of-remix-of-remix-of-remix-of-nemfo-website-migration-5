/** Auth uses a non-deliverable address internally; no address is collected from team members. */
export function teamLoginAddress(input: string): string {
  const id = input.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,40}$/.test(id)) throw new Error('Masukkan ID tim yang valid.');
  return `${id}@nempo.id`;
}

export function hasTeamAccess(member: { active: boolean } | null): boolean {
  return member?.active === true;
}