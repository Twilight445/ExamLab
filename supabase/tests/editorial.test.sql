begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id) select ('90000000-0000-4000-8000-00000000000'||n)::uuid from generate_series(1,5)n;
insert into private.user_roles(user_id,role_name)
select ('90000000-0000-4000-8000-00000000000'||n)::uuid,name
from unnest(array['editor','subject_expert','translator','support','admin']) with ordinality as r(name,n);
set local role authenticated;
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000001"}';
select throws_ok($$select create_practice_draft('verified_pyq','easy','40000000-0000-4000-8000-000000000002','en-IN','Synthetic',array['x','y'],1)$$,'P0001',null,'no PYQ from practice writer');
select throws_ok($$select create_practice_draft('ai_generated_practice','easy','40000000-0000-4000-8000-000000000002','en-IN','Synthetic',array['x','x'],1)$$,'23505',null,'no identical options');
do $$begin perform set_config('test.revision',create_practice_draft('ai_generated_practice','easy',
 '40000000-0000-4000-8000-000000000002','en-IN','Synthetic AI fixture',array['x','y'],1)::text,true); end$$;
select is((select state from question_versions where id=current_setting('test.revision')::uuid),'draft','editor can create draft');
reset role;
insert into private.translation_assignments values(current_setting('test.revision')::uuid,'90000000-0000-4000-8000-000000000003','or-IN');
set local role authenticated;
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000003"}';
select is((select count(*) from question_versions where state='draft'),1::bigint,'assigned drafts only');
select throws_ok($$select translate_draft(current_setting('test.revision')::uuid,'en-IN','Synthetic',array['x','y'])$$,'42501',null,'wrong language denied');
select lives_ok($$select translate_draft(current_setting('test.revision')::uuid,'or-IN','ନମୁନା',array['କ','ଖ'])$$,'assigned translator');
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000004"}';
select is((select count(*) from question_versions where state='draft'),0::bigint,'support cannot see drafts');
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000001"}';
select lives_ok($$select transition_question(current_setting('test.revision')::uuid,'review')$$,'editor submits');
select throws_ok($$select transition_question(current_setting('test.revision')::uuid,'verified')$$,'42501',null,'editor cannot verify');
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000002"}';
select lives_ok($$select transition_question(current_setting('test.revision')::uuid,'verified')$$,'expert verifies');
select throws_ok($$select transition_question(current_setting('test.revision')::uuid,'published')$$,'42501',null,'expert cannot publish');
set local request.jwt.claims='{"sub":"90000000-0000-4000-8000-000000000005"}';
select lives_ok($$select transition_question(current_setting('test.revision')::uuid,'published')$$,'admin publishes');
select throws_ok('select * from private.question_answer_keys','42501',null,'no direct admin key access');
select throws_ok('delete from private.user_roles','42501',null,'no direct admin role mutation');
select lives_ok($$select transition_question(current_setting('test.revision')::uuid,'archived')$$,'admin archives');
reset role;
select ok(exists(select from private.audit_logs where actor_id='90000000-0000-4000-8000-000000000005' and metadata->>'state'='published'),'admin publication audited');
select * from finish();
rollback;
