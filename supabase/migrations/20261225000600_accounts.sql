alter table public.profiles
  add column full_name text check (length(btrim(full_name)) between 1 and 100 and full_name !~ '[[:cntrl:]]'),
  add column updated_at timestamptz not null default now(),
  add column onboarding_step smallint not null default 1 check (onboarding_step between 1 and 3),
  add column onboarding_completed_at timestamptz;
grant update(full_name) on public.profiles to authenticated;

create function private.touch_profile() returns trigger language plpgsql set search_path='' as $$
begin
  if new.display_name ~ '[[:cntrl:]]' or length(new.display_name)>80 then
    raise check_violation;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger profile_timestamp before update on public.profiles
for each row execute function private.touch_profile();
create trigger audit after update on public.profiles
for each row execute function private.audit_change('id');
create trigger audit after insert or delete on public.user_target_exams
for each row execute function private.audit_change('user_id');

create function private.provision_student(uid uuid, metadata jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare n text := btrim(metadata->>'full_name');
begin
  insert into public.profiles(id,full_name) values(uid,
    case when jsonb_typeof(metadata->'full_name')='string' and length(n) between 1 and 100
      and n !~ '[[:cntrl:]]' then n end) on conflict do nothing;
  insert into private.user_roles(user_id,role_name) values(uid,'student') on conflict do nothing;
end $$;
revoke all on function private.provision_student(uuid,jsonb) from public,anon,authenticated,service_role;

create or replace function private.create_profile() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform private.provision_student(new.id,new.raw_user_meta_data);
  return new;
end $$;

create function public.ensure_profile() returns void
language sql security definer set search_path='' as $$
  select private.provision_student(id,raw_user_meta_data) from auth.users where id=auth.uid()
$$;
create function public.my_roles() returns setof text
language sql stable security definer set search_path='' as $$
  select role_name from private.user_roles where user_id=auth.uid()
$$;

create function public.available_targets() returns table(id uuid,title text, family_en text,family_or text)
language sql stable security definer set search_path='' as $$
  select e.id,e.title::text,f.name_en::text,f.name_or::text from public.exams e
  join public.exam_families f on f.id=e.family_id
  join public.exam_authorities a on a.code=f.authority
  where auth.uid() is not null and e.published and f.published and a.published and not f.development_only
    and exists(select from public.exam_cycles c join public.exam_patterns p on p.cycle_id=c.id
               where c.exam_id=e.id and p.state='verified')
  order by f.slug,e.slug
$$;
-- Keep the existing owner policy and narrow direct inserts to the same eligible IDs.
create policy verified_target on public.user_target_exams as restrictive for insert to authenticated
  with check (exam_id in (select id from public.available_targets()));

create function public.save_account(p_action text,p_name text default null,p_display text default null,
  p_locale text default null,p_targets uuid[] default '{}') returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); step smallint;
begin
  select onboarding_step into step from public.profiles where id=uid for update;
  if not found then raise insufficient_privilege; end if;
  if p_action in ('basic','settings') then
    if p_action='settings' and nullif(btrim(p_name),'') is null then raise check_violation; end if;
    update public.profiles set display_name=nullif(btrim(p_display),''),
      locale=p_locale, full_name=case when p_action='settings' then btrim(p_name) else full_name end,
      onboarding_step=case when p_action='basic' then greatest(step,2) else step end where id=uid;
  end if;
  if p_action in ('targets','settings') then
    if (p_action='targets' and step<2) or p_targets is null or cardinality(p_targets)>100
       or exists(select unnest(p_targets) except select id from public.available_targets())
    then raise check_violation; end if;
    delete from public.user_target_exams where user_id=uid and not (exam_id=any(p_targets));
    insert into public.user_target_exams(user_id,exam_id)
      select distinct uid,unnest(p_targets) on conflict do nothing;
    if p_action='targets' then update public.profiles set onboarding_step=3 where id=uid; end if;
  elsif p_action='finish' and step=3 then
    update public.profiles set onboarding_completed_at=coalesce(onboarding_completed_at,now()) where id=uid;
  elsif p_action is distinct from 'basic' then raise check_violation;
  end if;
end $$;
revoke all on function public.ensure_profile(),public.my_roles(),public.available_targets(),
  public.save_account(text,text,text,text,uuid[]) from public,anon,service_role;
grant execute on function public.ensure_profile(),public.my_roles(),public.available_targets(),
  public.save_account(text,text,text,text,uuid[]) to authenticated;
