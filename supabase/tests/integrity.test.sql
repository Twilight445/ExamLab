begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
select ok(not exists(select from pg_tables where schemaname in ('public','private') and not rowsecurity),'RLS enabled');
select throws_ok($$insert into subjects(slug,title) values('reasoning','Duplicate')$$,'23505',null,'unique slug');
select throws_ok($$insert into topics(subject_id,slug,title) values(gen_random_uuid(),'missing','Missing')$$,'23503',null,'FK');
select throws_ok($$update topics set parent_id=id$$,'P0001',null,'no cycles');
insert into exam_cycles values('71000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Synthetic test');
select throws_ok($$insert into exam_patterns(cycle_id,revision,duration_seconds)
  select id,1,-1 from exam_cycles$$,'23514',null,'positive duration');
insert into exam_patterns(id,cycle_id,revision,duration_seconds,question_count,maximum_marks,languages)
 values('72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',1,60,1,1,array['en-IN']);
select throws_ok($$insert into exam_sections(pattern_id,position,title,question_count,correct_marks,penalty,qualifying,counts_for_merit)
 select id,1,'Synthetic',1,1,-1,true,false from exam_patterns$$,'23514',null,'invalid penalty');
insert into exam_sections(pattern_id,position,title,question_count,correct_marks,penalty,qualifying,counts_for_merit)
 select id,1,'Synthetic',1,1,0.25,true,false from exam_patterns;
select throws_ok($$update exam_patterns set state='verified'$$,'P0001','Incomplete or inconsistent pattern','requires official evidence');
select throws_ok($$update question_versions set state='review' where state='draft'$$,'P0001','Incomplete MCQ','reject incomplete draft');
select throws_ok($$update question_versions set state='published' where state='draft'$$,'P0001',null,'no review bypass');
select throws_ok($$update question_versions set difficulty='hard' where state='published'$$,'P0001',null,'locked version');
select throws_ok($$delete from option_translations$$,'P0001',null,'locked option');
select throws_ok($$update private.question_answer_keys set position=2$$,'P0001',null,'locked key');
select throws_ok($$update private.question_explanations set body='changed'$$,'P0001',null,'locked explanation');
select throws_ok($$insert into private.question_answer_keys select id,1 from question_versions where state='draft'$$,'23503',null,'answer must reference own option');
select throws_ok($$update questions set provenance='verified_pyq'$$,'P0001',null,'immutable provenance');
select ok(exists(select from private.audit_logs where entity='question_answer_keys'),'key changes audited');
select ok(not exists(select from private.audit_logs where metadata ?| array['position','body','stem','password','token']),'no sensitive audit fields');
select throws_ok($$update exam_patterns set languages=array['unsupported']$$,'23514',null,'supported languages only');
select throws_ok($$update exam_patterns set maximum_marks='NaN'$$,'23514',null,'finite marks only');
select throws_ok($$update exam_patterns set question_count=0$$,'23514',null,'nonempty pattern');
select throws_ok($$update exam_sections set time_limit_seconds=0$$,'23514',null,'positive section limit');
select throws_ok($$update question_translations set stem='changed' where version_id='60000000-0000-4000-8000-000000000001'$$,'P0001',null,'locked stem');
select throws_ok($$delete from question_topics$$,'P0001',null,'frozen classifications');
select throws_ok($$insert into question_versions(question_id,revision,difficulty,format) select id,3,'easy','numerical' from questions$$,'23514',null,'unimplemented format denied');
select ok(not has_schema_privilege('authenticated','private','usage'),'authenticated cannot resolve private objects');
select ok(not has_schema_privilege('anon','private','usage'),'anonymous cannot resolve private objects');
select ok(not exists(select from pg_proc where pronamespace='private'::regnamespace and prosecdef
  and not coalesce(proconfig @> array['search_path=""'],false)),'fixed private definer search paths');
select * from finish();
rollback;
