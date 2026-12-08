-- Execute on the fresh prototype database only. Fixtures never survive rollback.
begin;
insert into auth.users(id,email) values ('00000000-0000-4000-8000-000000000001','staff-a@example.invalid'),('00000000-0000-4000-8000-000000000002','staff-b@example.invalid'),('00000000-0000-4000-8000-000000000003','member-a@example.invalid'),('00000000-0000-4000-8000-000000000004','unassigned@example.invalid');
insert into public.organizations(id,name,workspace_label) values ('00000000-0000-4000-9000-000000000001','Test A','test-a'),('00000000-0000-4000-9000-000000000002','Test B','test-b');
insert into public.organization_memberships values ('00000000-0000-4000-9000-000000000001','00000000-0000-4000-8000-000000000001','staff'),('00000000-0000-4000-9000-000000000002','00000000-0000-4000-8000-000000000002','staff'),('00000000-0000-4000-9000-000000000001','00000000-0000-4000-8000-000000000003','member');
insert into public.accessflow_workspace_snapshots(workspace_label,user_id,payload) values ('test-a','00000000-0000-4000-8000-000000000001','{}'),('test-b','00000000-0000-4000-8000-000000000002','{}');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$ begin
 if (select count(*) from public.accessflow_workspace_snapshots)<>1 then raise exception 'staff isolation'; end if;
 if (select count(*) from public.organizations)<>1 then raise exception 'organization isolation'; end if;
 if (select count(*) from public.organization_memberships)<>1 then raise exception 'membership isolation'; end if;
 insert into public.accessflow_workspace_snapshots(workspace_label,user_id,payload) values ('test-a',auth.uid(),'{}');
 begin insert into public.accessflow_workspace_snapshots(workspace_label,user_id,payload) values ('test-b',auth.uid(),'{}'); raise exception 'cross-org write allowed'; exception when insufficient_privilege then null; end;
 begin insert into public.accessflow_workspace_snapshots(workspace_label,user_id,payload) values ('test-a','00000000-0000-4000-8000-000000000002','{}'); raise exception 'spoof allowed'; exception when insufficient_privilege then null; end;
 begin update public.accessflow_workspace_snapshots set payload='{"tampered":true}'; raise exception 'update allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
do $$ begin
 if (select count(*) from public.accessflow_workspace_snapshots)<>0 then raise exception 'member read allowed'; end if;
 begin insert into public.accessflow_workspace_snapshots(workspace_label,user_id,payload) values ('test-a',auth.uid(),'{}'); raise exception 'member write allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000004',true);
do $$ begin if (select count(*) from public.accessflow_workspace_snapshots)<>0 then raise exception 'unassigned read allowed'; end if; end $$;
reset role;
set local role anon;
do $$ begin begin perform count(*) from public.accessflow_workspace_snapshots; raise exception 'anonymous read allowed'; exception when insufficient_privilege then null; end; end $$;
rollback;
