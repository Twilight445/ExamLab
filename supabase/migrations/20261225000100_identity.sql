create schema private;
revoke all on schema private from public, anon, authenticated, service_role;
revoke create on schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text check (length(btrim(display_name)) between 1 and 80),
  locale text not null default 'en-IN' check (locale in ('en-IN','or-IN')),
  created_at timestamptz not null default now()
);
create table private.roles (
  name text primary key
);
insert into private.roles values ('student'),('admin'),('editor'),('subject_expert'),('translator'),('support');
create table private.user_roles (
  user_id uuid references public.profiles on delete cascade,
  role_name text references private.roles,
  granted_at timestamptz not null default now(),
  primary key(user_id, role_name)
);
create table private.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid not null,
  occurred_at timestamptz not null default clock_timestamp(),
  correlation_id bigint not null default txid_current(),
  metadata jsonb not null
);
create index audit_entity on private.audit_logs(entity,entity_id,occurred_at);
create index audit_actor on private.audit_logs(actor_id,occurred_at);
alter table private.roles enable row level security;
alter table private.user_roles enable row level security;
alter table private.audit_logs enable row level security;
alter table public.profiles enable row level security;
revoke all on public.profiles from public,anon,authenticated,service_role;
grant select,update(display_name,locale) on public.profiles to authenticated;
create policy self_read on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy self_edit on public.profiles for update to authenticated
using (id=(select auth.uid())) with check (id=(select auth.uid()));

create function private.has_role(wanted text) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select from private.user_roles where user_id=auth.uid() and role_name=wanted)
$$;
-- Policy expressions resolve this helper at definition time. No private schema usage grant.
grant execute on function private.has_role(text) to authenticated;

create function private.audit_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  row_data jsonb := case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into private.audit_logs(actor_id,action,entity,entity_id,metadata)
  values(auth.uid(),tg_op,tg_table_name,(row_data->>tg_argv[0])::uuid,
    jsonb_strip_nulls(jsonb_build_object('role',row_data->>'role_name',
      'state',row_data->>'state','locale',row_data->>'locale',
      'previous_state',to_jsonb(old)->>'state','option_id',case when tg_table_name='question_options' then row_data->>'id' end)));
  return null;
end $$;
create trigger audit after insert or update or delete on private.user_roles
for each row execute function private.audit_change('user_id');

create function private.create_profile() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id) values (new.id);
  insert into private.user_roles(user_id,role_name) values(new.id,'student');
  return new;
end $$;
create trigger examlab_profile after insert on auth.users
for each row execute function private.create_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
insert into private.user_roles(user_id,role_name) select id,'student' from public.profiles on conflict do nothing;
