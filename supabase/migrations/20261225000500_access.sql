-- Enumerate API surface. Never grant write access to editorial tables.
create function private.assigned(v uuid, lang text default null) returns boolean
language sql stable security definer set search_path='' as $$
  select private.has_role('translator') and exists(
    select from private.translation_assignments where user_id=auth.uid() and version_id=v
      and (lang is null or locale=lang))
$$;
grant execute on function private.assigned(uuid,text) to authenticated;

grant select on public.questions,public.question_versions,public.question_translations,
  public.question_options,public.option_translations to authenticated;
create policy revisions on public.question_versions for select to authenticated using (
  state='published' or (select private.has_role('admin')) or (select private.has_role('editor'))
  or (select private.has_role('subject_expert')) or (state='draft' and private.assigned(id))
);
create policy identity_visible on public.questions for select to authenticated using (
  exists(select from public.question_versions v where v.question_id=questions.id)
);
do $$ declare relation regclass;
begin
  foreach relation in array array['public.question_translations','public.question_options','public.option_translations']::regclass[]
  loop
    execute format('create policy visible on %s for select to authenticated using
      (exists(select from public.question_versions v where v.id=version_id))',relation);
  end loop;
  foreach relation in array array['public.subjects','public.topics','public.exam_topics','public.section_topics',
    'public.question_topics','public.question_exams','public.exam_patterns','public.exam_sections','public.exam_cycles']::regclass[]
  loop
    execute format('grant select on %s to authenticated',relation);
    execute format('create policy editorial on %s for select to authenticated using
      ((select private.has_role(''admin'')) or (select private.has_role(''editor'')) or (select private.has_role(''subject_expert'')))',relation);
  end loop;
end $$;

-- All public mutation functions check the caller before resolving identifiers.
create function public.create_practice_draft(p_provenance text, p_difficulty text, p_topic uuid,
  p_locale text, p_stem text, p_options text[], p_correct integer, p_explanation text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare q uuid; v uuid;
begin
  if not (private.has_role('admin') or private.has_role('editor')) then raise insufficient_privilege; end if;
  if p_provenance not in ('editorial_practice','ai_generated_practice') or cardinality(p_options)<2
    or array_ndims(p_options) is distinct from 1 then raise exception 'Invalid practice draft'; end if;
  insert into public.questions(provenance) values(p_provenance) returning id into q;
  insert into public.question_versions(question_id,revision,difficulty) values(q,1,p_difficulty) returning id into v;
  insert into public.question_topics values(v,p_topic);
  insert into public.question_translations values(v,p_locale,p_stem);
  insert into public.question_options select v,n from generate_series(1,cardinality(p_options)) n;
  insert into public.option_translations select v,n,p_locale,body from unnest(p_options) with ordinality as o(body,n);
  insert into private.question_answer_keys values(v,p_correct);
  if p_explanation is not null then insert into private.question_explanations values(v,p_locale,p_explanation); end if;
  return v;
end $$;

create function public.translate_draft(p_version uuid,p_locale text,p_stem text,p_options text[])
returns void language plpgsql security definer set search_path='' as $$
begin
  if not (private.has_role('admin') or private.assigned(p_version,p_locale)) then raise insufficient_privilege; end if;
  perform from public.question_versions where id=p_version and state='draft' for update;
  if not found or cardinality(p_options) is distinct from (select count(*) from public.question_options where version_id=p_version)
    or array_ndims(p_options) is distinct from 1 then raise exception 'Invalid translation'; end if;
  insert into public.question_translations values(p_version,p_locale,p_stem)
    on conflict(version_id,locale) do update set stem=excluded.stem;
  delete from public.option_translations where version_id=p_version and locale=p_locale;
  insert into public.option_translations select p_version,n,p_locale,body from unnest(p_options) with ordinality as o(body,n);
end $$;

create function public.transition_question(p_version uuid,p_state text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not (private.has_role('admin') or (p_state='review' and private.has_role('editor'))
    or (p_state in ('draft','verified') and private.has_role('subject_expert'))) or p_state is null
    then raise insufficient_privilege; end if;
  update public.question_versions set state=p_state where id=p_version;
  if not found then raise exception 'Unknown revision'; end if;
end $$;
revoke all on function public.create_practice_draft(text,text,uuid,text,text,text[],integer,text),
  public.translate_draft(uuid,text,text,text[]), public.transition_question(uuid,text) from public,anon,service_role;
grant execute on function public.create_practice_draft(text,text,uuid,text,text,text[],integer,text),
  public.translate_draft(uuid,text,text,text[]), public.transition_question(uuid,text) to authenticated;

do $$ declare relation regclass;
begin
  foreach relation in array array['public.questions','public.question_versions','public.exam_families',
    'public.exams','public.exam_cycles','public.exam_patterns','public.exam_sections','private.source_references',
    'public.subjects','public.topics']::regclass[]
  loop
    execute format('create trigger audit after insert or update or delete on %s for each row execute function private.audit_change(''id'')',relation);
  end loop;
  foreach relation in array array['public.question_options','public.option_translations','public.question_translations',
    'public.question_exams','public.question_topics','private.question_answer_keys','private.question_explanations',
    'private.translation_assignments']::regclass[]
  loop
    execute format('create trigger audit after insert or update or delete on %s for each row execute function private.audit_change(''version_id'')',relation);
  end loop;
end $$;
create trigger audit after insert or update or delete on public.exam_topics for each row execute function private.audit_change('exam_id');
create trigger audit after insert or update or delete on public.section_topics for each row execute function private.audit_change('section_id');
