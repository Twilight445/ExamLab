create table public.questions (
  id uuid primary key default gen_random_uuid(),
  provenance text not null check(provenance in ('verified_pyq','editorial_practice','ai_generated_practice')),
  created_at timestamptz not null default now()
);
create trigger preserve before update or delete on public.questions for each row execute function private.keep_history();

create table public.question_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions,
  revision integer not null check(revision>0),
  format text not null default 'single_mcq' check(format='single_mcq'),
  difficulty text not null check(difficulty in ('easy','medium','hard')),
  state text not null default 'draft' check(state in ('draft','review','verified','published','archived')),
  source_id uuid references private.source_references,
  exam_year integer check(exam_year between 1900 and 9999),
  shift public.content_text,
  created_at timestamptz not null default now(),
  unique(question_id,revision)
);
create unique index published_revision on public.question_versions(question_id) where state='published';
create table public.question_translations (
  version_id uuid references public.question_versions,
  locale text check(locale in ('en-IN','or-IN')),
  stem public.content_text not null,
  primary key(version_id,locale)
);
-- One stable option identifier across languages, independent of its display text.
create table public.question_options (
  version_id uuid references public.question_versions,
  position integer check(position>0),
  primary key(version_id,position)
);
create table public.option_translations (
  version_id uuid, position integer, locale text,
  body public.content_text not null,
  primary key(version_id,position,locale),
  foreign key(version_id,position) references public.question_options,
  foreign key(version_id,locale) references public.question_translations,
  unique(version_id,locale,body)
);
create table private.question_answer_keys (
  version_id uuid primary key,
  position integer not null,
  foreign key(version_id,position) references public.question_options
);
create table private.question_explanations (
  version_id uuid, locale text, body public.content_text not null,
  primary key(version_id,locale),
  foreign key(version_id,locale) references public.question_translations
);
create table private.translation_assignments (
  version_id uuid references public.question_versions,
  user_id uuid references public.profiles on delete cascade,
  locale text check(locale in ('en-IN','or-IN')),
  primary key(version_id,user_id,locale)
);
create index translator_assignment on private.translation_assignments(user_id);
create table public.question_topics (
  version_id uuid references public.question_versions,
  topic_id uuid references public.topics,
  primary key(version_id,topic_id)
);
create index by_topic on public.question_topics(topic_id);
create table public.question_exams (
  version_id uuid references public.question_versions,
  exam_id uuid references public.exams,
  primary key(version_id,exam_id)
);
create index by_exam on public.question_exams(exam_id);

create function private.question_transition() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='INSERT' then
    if new.state<>'draft' then raise exception 'Start with draft'; end if;
    return new;
  end if;
  if to_jsonb(new)-'state'<>to_jsonb(old)-'state' or (old.state,new.state) not in
     (('draft','review'),('review','draft'),('review','verified'),('verified','published'),('published','archived'))
  then raise exception 'Invalid revision change'; end if;
  if new.state='review' then
    if (select count(*) from public.question_options where version_id=new.id)<2
       or not exists(select from private.question_answer_keys where version_id=new.id)
       or not exists(select from public.question_topics where version_id=new.id)
       or not exists(select from public.question_translations where version_id=new.id)
       or exists(select from public.question_translations t join public.question_options o using(version_id)
                 where t.version_id=new.id and not exists(select from public.option_translations v
                  where v.version_id=new.id and v.position=o.position and v.locale=t.locale))
    then raise exception 'Incomplete MCQ'; end if;
    if exists(select from public.questions where id=new.question_id and provenance='verified_pyq')
       and (not exists(select from private.source_references where id=new.source_id and official and verified_at is not null)
          or not exists(select from public.question_exams where version_id=new.id))
    then raise exception 'Official evidence required'; end if;
  end if;
  return new;
end $$;
create trigger transition before insert or update on public.question_versions for each row execute function private.question_transition();
create trigger preserve before delete on public.question_versions for each row execute function private.keep_history();

create function private.draft_required() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='UPDATE' and new.version_id<>old.version_id then raise exception 'Cannot move content'; end if;
  perform from public.question_versions where id=coalesce(new.version_id,old.version_id) and state='draft' for update;
  if not found then raise exception 'Draft revision required'; end if;
  return coalesce(new,old);
end $$;
do $$ declare relation regclass;
begin
  foreach relation in array array['public.questions','public.question_versions','public.question_translations',
    'public.question_options','public.option_translations','public.question_topics','public.question_exams',
    'private.question_answer_keys','private.question_explanations','private.translation_assignments']::regclass[]
  loop
    execute format('alter table %s enable row level security',relation);
    execute format('revoke all on %s from public,anon,authenticated,service_role',relation);
    if relation not in ('public.questions'::regclass,'public.question_versions'::regclass,'private.translation_assignments'::regclass) then
      execute format('create trigger protect before insert or update or delete on %s for each row execute function private.draft_required()',relation);
    end if;
  end loop;
end $$;
