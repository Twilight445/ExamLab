-- Read-only comparison for a trusted SQL session. No user records or credentials.
begin read only;
select version, name, cardinality(statements) as statement_count
from supabase_migrations.schema_migrations order by version;

select n.nspname as schema_name, c.relname as relation_name, c.relrowsecurity as rls,
  (select count(*) from pg_policy where polrelid=c.oid) as policy_count,
  has_table_privilege('anon', c.oid, 'SELECT') as anon_read_grant,
  has_table_privilege('authenticated', c.oid, 'SELECT') as authenticated_read_grant
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname in ('public','private') and c.relkind in ('r','p')
order by 1,2;

select has_schema_privilege('anon','private','USAGE') as anon_private_usage,
       has_schema_privilege('authenticated','private','USAGE') as authenticated_private_usage;

select p.oid::regprocedure as routine, p.proconfig as function_settings,
  has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
  has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef
order by p.proname;
rollback;
