# Team workspace

- Team login uses real Cloud Auth with a deterministic non-deliverable address, an immutable profile username and active membership checked through own-row RLS; never grant an admin role to a shared team account, because team access must stay separate from CMS.
- Keep identity state in the shared team-session external store with one Auth listener, because the header and login must agree after sign-in and sign-out.
- Team screens use the scoped `.team-page` semantic tokens defined in global CSS, because CMS styling must not leak into the team workspace.- Workspace sections are one config list in team-workspace-view.tsx with a generic list/add/delete view; why: nine sections stay consistent.
- The Tour & Travel calculator reads locked client plans through an active-member-only server function and shared tested math (`planForPax`, `planWithCrew`, `teamPackageCost`); actual base = vendor costs + payroll, while quoted budget stays unchanged and profit = markup + quoted crew budget minus payroll; why: payroll simulations must not silently alter client quotes or expose prices to non-members.
- The first shared account `nempoteam` is created once from `/team` via `createFirstTeamAccount` (manager role, never admin), only while no team member exists; why: migrated auth users cannot carry passwords.
