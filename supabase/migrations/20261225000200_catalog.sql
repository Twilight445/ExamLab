create domain public.slug as text check (value ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create domain public.content_text as text check (btrim(value)<>'');
create domain public.marks as numeric(12,4) check(value>=0 and value<'Infinity'::numeric);
create table private.source_references (
  id uuid primary key default gen_random_uuid(),
  title public.content_text not null,
  url text not null unique check(url ~ '^https://[^[:space:]]+$'),
  verified_at timestamptz,
  official boolean not null default false
);
alter table private.source_references enable row level security;
create table public.exam_authorities (
  code text primary key check(code ~ '^[A-Z]+$'),
  name public.content_text not null unique,
  published boolean not null default false
);
create table public.exam_families (
  id uuid primary key default gen_random_uuid(),
  authority text not null references public.exam_authorities,
  slug public.slug not null unique,
  category text not null check(category in ('exam','series','category','teaching')),
  name_en public.content_text not null, name_or public.content_text not null,
  summary_en public.content_text not null, summary_or public.content_text not null,
  aliases text[] not null default '{}',
  published boolean not null default false,
  development_only boolean not null default false
);
create index families_authority on public.exam_families(authority);
create table public.exams (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.exam_families,
  slug public.slug unique not null,
  title public.content_text not null,
  published boolean not null default false
);
create index exams_family on public.exams(family_id);
create table public.exam_cycles (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams,
  label public.content_text not null,
  unique(exam_id,label)
);
create table public.exam_patterns (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.exam_cycles,
  revision integer not null check(revision>0),
  state text not null default 'draft' check(state in ('draft','verified','archived')),
  source_id uuid references private.source_references,
  duration_seconds integer check(duration_seconds>0),
  question_count integer check(question_count>0),
  maximum_marks public.marks check(maximum_marks>0),
  languages text[] check(cardinality(languages)>0 and languages <@ array['en-IN','or-IN']),
  created_at timestamptz not null default now(),
  unique(cycle_id,revision)
);
create unique index current_pattern on public.exam_patterns(cycle_id) where state='verified';
create table public.exam_sections (
  id uuid primary key default gen_random_uuid(),
  pattern_id uuid not null references public.exam_patterns,
  position integer not null check(position>0),
  title public.content_text not null,
  question_count integer not null check(question_count>0),
  correct_marks public.marks not null check(correct_marks>0),
  penalty public.marks not null default 0,
  qualifying boolean not null,
  counts_for_merit boolean not null,
  time_limit_seconds integer check(time_limit_seconds>0),
  languages text[] check(cardinality(languages)>0 and languages <@ array['en-IN','or-IN']),
  unique(pattern_id,position)
);
create table public.user_target_exams (
  user_id uuid references public.profiles on delete cascade,
  exam_id uuid references public.exams,
  selected_at timestamptz not null default now(),
  primary key(user_id,exam_id)
);
create index target_exam on public.user_target_exams(exam_id);
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug public.slug unique not null,
  title public.content_text not null
);
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects,
  parent_id uuid,
  slug public.slug not null,
  title public.content_text not null,
  unique(subject_id,slug), unique(subject_id,id),
  foreign key(subject_id,parent_id) references public.topics(subject_id,id),
  check(parent_id<>id)
);
create index topics_parent on public.topics(parent_id);
-- Parents must already exist. Reparenting is disallowed, preventing concurrent cycles.
create function private.topic_parent() returns trigger language plpgsql set search_path='' as $$
begin
  if (tg_op='UPDATE' and (old.parent_id,old.subject_id,old.id) is distinct from (new.parent_id,new.subject_id,new.id))
     or (new.parent_id is not null and not exists(select from public.topics where id=new.parent_id)) then
    raise exception 'Invalid or changed topic parent';
  end if;
  return new;
end $$;
create trigger hierarchy before insert or update on public.topics for each row execute function private.topic_parent();
create table public.exam_topics (
  exam_id uuid references public.exams, topic_id uuid references public.topics,
  primary key(exam_id,topic_id)
);
create index topic_exams on public.exam_topics(topic_id);
create table public.section_topics (
  section_id uuid references public.exam_sections, topic_id uuid references public.topics,
  primary key(section_id,topic_id)
);
create index topic_sections on public.section_topics(topic_id);

do $$ declare relation regclass;
begin
  foreach relation in array array['public.exam_authorities','public.exam_families','public.exams',
    'public.exam_cycles','public.exam_patterns','public.exam_sections','public.user_target_exams',
    'public.subjects','public.topics','public.exam_topics','public.section_topics']::regclass[]
  loop
    execute format('alter table %s enable row level security',relation);
    execute format('revoke all on %s from public, anon, authenticated, service_role',relation);
  end loop;
end $$;
grant select on public.exam_authorities,public.exam_families,public.exams to anon,authenticated;
create policy listed on public.exam_authorities for select to anon,authenticated using(published);
create policy listed on public.exam_families for select to anon,authenticated using
  (published and exists(select from public.exam_authorities a where a.code=authority));
create policy listed on public.exams for select to anon,authenticated using
  (published and exists(select from public.exam_families f where f.id=family_id));
grant select,insert(user_id,exam_id),delete on public.user_target_exams to authenticated;
create policy own on public.user_target_exams to authenticated using(user_id=(select auth.uid()))
  with check(user_id=(select auth.uid()) and exists(select from public.exams e where e.id=exam_id));
