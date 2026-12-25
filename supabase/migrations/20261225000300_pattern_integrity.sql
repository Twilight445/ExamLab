create function private.pattern_transition() returns trigger
language plpgsql set search_path='' as $$
declare totals record;
begin
  if tg_op='INSERT' and new.state<>'draft' then raise exception 'Start with draft'; end if;
  if tg_op='UPDATE' and old.state<>'draft' then
    if old.state='verified' and new.state='archived' and
       to_jsonb(old)-'state'=to_jsonb(new)-'state' then return new; end if;
    raise exception 'Frozen pattern';
  end if;
  if new.state='verified' then
    select sum(question_count) as n, sum(question_count*correct_marks) as marks,
      sum(time_limit_seconds) as seconds, bool_and(languages <@ new.languages) as valid
      into totals from public.exam_sections where pattern_id=new.id;
    if new.duration_seconds is null or new.languages is null or new.maximum_marks is null
      or new.question_count is null or totals.n is distinct from new.question_count
      or totals.marks is distinct from new.maximum_marks or totals.seconds>new.duration_seconds
      or totals.valid is false or not exists(select from private.source_references
        where id=new.source_id and official and verified_at is not null)
    then raise exception 'Incomplete or inconsistent pattern'; end if;
  end if;
  return new;
end $$;
create trigger verify before insert or update on public.exam_patterns for each row execute function private.pattern_transition();

create function private.section_guard() returns trigger
language plpgsql set search_path='' as $$
declare parent uuid;
begin
  if tg_table_name='section_topics' then
    if tg_op='UPDATE' and old.section_id<>new.section_id then raise exception 'Cannot move mapping'; end if;
    select pattern_id into parent from public.exam_sections where id=coalesce(new.section_id,old.section_id) for update;
  else
    if tg_op='UPDATE' and old.pattern_id<>new.pattern_id then raise exception 'Cannot move section'; end if;
    parent:=coalesce(new.pattern_id,old.pattern_id);
  end if;
  perform from public.exam_patterns where id=parent and state='draft' for update;
  if not found then raise exception 'Draft pattern required'; end if;
  return coalesce(new,old);
end $$;
create trigger protect before insert or update or delete on public.exam_sections for each row execute function private.section_guard();
create trigger protect before insert or update or delete on public.section_topics for each row execute function private.section_guard();
create function private.keep_history() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Append-only history'; end $$;
create trigger preserve before delete on public.exam_patterns for each row execute function private.keep_history();
create trigger preserve before update or delete on private.source_references for each row execute function private.keep_history();
create trigger preserve before update or delete on private.audit_logs for each row execute function private.keep_history();
