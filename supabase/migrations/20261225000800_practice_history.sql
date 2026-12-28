-- The dashboard needs only completed attempts for this fixed paper.
create function public.practice_history()
returns table(finished_at timestamptz, answers jsonb)
language sql stable security definer set search_path = '' as $$
  select coalesce(submitted_at, started_at + interval '20 minutes'), responses
  from private.practice_attempts
  where student = auth.uid() and paper = 'mixed-v1'
    and (submitted_at is not null or started_at + interval '20 minutes' <= now())
  order by started_at desc
  limit 5
$$;
revoke all on function public.practice_history() from public, anon, service_role;
grant execute on function public.practice_history() to authenticated;
