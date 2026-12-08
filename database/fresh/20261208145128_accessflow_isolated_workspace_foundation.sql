-- Fresh prototype: membership is provisioned by a trusted administrator, never by signup.
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  workspace_label text not null unique check (length(trim(workspace_label)) between 1 and 100),
  created_at timestamptz not null default now()
);
create table public.organization_memberships (
  organization_id uuid not null references public.organizations(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','staff','member')),
  primary key (organization_id,user_id)
);
create index organization_memberships_user_idx on public.organization_memberships(user_id);
-- Compatibility bridge for the existing staff snapshot client. Member accounts
-- cannot access snapshots, even when they belong to the same organization.
create table public.accessflow_workspace_snapshots (
  id uuid primary key default gen_random_uuid(),
  workspace_label text not null references public.organizations(workspace_label),
  user_id uuid not null references auth.users(id),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index accessflow_snapshots_latest_idx on public.accessflow_workspace_snapshots(workspace_label,updated_at desc);
create index accessflow_snapshots_user_idx on public.accessflow_workspace_snapshots(user_id);
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.accessflow_workspace_snapshots enable row level security;
revoke all on public.organizations,public.organization_memberships,public.accessflow_workspace_snapshots from public,anon,authenticated;
grant select on public.organizations,public.organization_memberships to authenticated;
grant select on public.accessflow_workspace_snapshots to authenticated;
grant insert (workspace_label,user_id,payload) on public.accessflow_workspace_snapshots to authenticated;
create policy membership_read_self on public.organization_memberships for select to authenticated using (user_id=(select auth.uid()));
create policy organization_read_member on public.organizations for select to authenticated using (
  exists (select 1 from public.organization_memberships m where m.organization_id=organizations.id and m.user_id=(select auth.uid()))
);
create policy snapshot_read_staff on public.accessflow_workspace_snapshots for select to authenticated using (
  exists (select 1 from public.organizations o join public.organization_memberships m on m.organization_id=o.id
    where o.workspace_label=accessflow_workspace_snapshots.workspace_label and m.user_id=(select auth.uid()) and m.role in ('admin','staff'))
);
create policy snapshot_insert_staff on public.accessflow_workspace_snapshots for insert to authenticated with check (
  user_id=(select auth.uid()) and exists (select 1 from public.organizations o join public.organization_memberships m on m.organization_id=o.id
    where o.workspace_label=accessflow_workspace_snapshots.workspace_label and m.user_id=(select auth.uid()) and m.role in ('admin','staff'))
);
comment on table public.accessflow_workspace_snapshots is 'Temporary fictional-data-only compatibility bridge; append-only staff snapshots. Not a normalized member data store.';
