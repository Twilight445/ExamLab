-- One fixed, versioned practice paper. Preserve v1 when adding future papers.
create table private.practice_attempts (
 id uuid primary key default gen_random_uuid(),
 student uuid not null references public.profiles on delete cascade,
 paper text not null default 'mixed-v1' check(paper='mixed-v1'),
 started_at timestamptz not null default clock_timestamp(),
 submitted_at timestamptz,
 responses jsonb not null default '{}',
 flags jsonb not null default '{}',
 position int not null default 0
);
alter table private.practice_attempts enable row level security;
revoke all on private.practice_attempts from public,anon,authenticated,service_role;
create unique index one_live_mock on private.practice_attempts(student) where submitted_at is null;
create index practice_history on private.practice_attempts(student,started_at desc);

create function public.practice_mock(op text, attempt uuid default null, item int default null,
 choice int default null, flagged boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 a private.practice_attempts;
 deadline timestamptz;
begin
 if uid is null then raise insufficient_privilege; end if;
 if op='start' then
   insert into private.practice_attempts(student) values(uid) on conflict do nothing;
 end if;
 select * into a from private.practice_attempts where student=uid
 and (attempt is null or id=attempt) order by started_at desc limit 1 for update;
 if not found then
   if op='read' and attempt is null then return '{}'::jsonb; end if;
   raise insufficient_privilege;
 end if;
 deadline:=a.started_at+interval '20 minutes';
 if op in ('save','submit') and attempt is null then raise insufficient_privilege; end if;
 if a.submitted_at is null and (clock_timestamp()>=deadline or op='submit') then
   update private.practice_attempts set submitted_at=least(clock_timestamp(),deadline)
     where id=a.id returning * into a;
 elsif op='save' and a.submitted_at is null then
   if item is null or item not between 0 and 19 or choice not between 0 and 3 or flagged is null
     then raise check_violation; end if;
   update private.practice_attempts set position=item,
     responses=responses||jsonb_build_object(item::text,choice),
     flags=flags||jsonb_build_object(item::text,flagged)
     where id=a.id returning * into a;
 end if;
 return jsonb_build_object('id',a.id,'done',a.submitted_at is not null,
 'remaining',greatest(0,ceil(extract(epoch from deadline-clock_timestamp()))),
 'position',a.position,'answers',a.responses,'flags',a.flags);
end $$;
revoke all on function public.practice_mock(text,uuid,int,int,boolean) from public,anon,service_role;
grant execute on function public.practice_mock(text,uuid,int,int,boolean) to authenticated;
