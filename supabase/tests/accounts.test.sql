begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,raw_user_meta_data) values
 ('81000000-0000-4000-8000-000000000001','{"full_name":"Example","role":"admin"}'),
 ('81000000-0000-4000-8000-000000000002','{"full_name":42}');
select is((select full_name from profiles where id='81000000-0000-4000-8000-000000000002'),null,'ignore non-string metadata');
set local role anon;
select throws_ok('select ensure_profile()','42501',null,'anonymous repair denied');
select throws_ok('select my_roles()','42501',null,'anonymous role lookup denied');
set local role authenticated;
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000001"}';
select ensure_profile();
select ensure_profile();
select is((select full_name from profiles),'Example','idempotent signup');
select is(array(select my_roles()),array['student'],'metadata ignored');
select throws_ok('update profiles set onboarding_completed_at=now()','42501',null,'protected completion');
select throws_ok('update profiles set onboarding_step=3','42501',null,'protected step');
select throws_ok($$update profiles set full_name=' '$$,'23514',null,'invalid name');
select throws_ok($$select save_account('finish')$$,'23514',null,'no early completion');
select save_account('basic',p_display=>'Learner',p_locale=>'or-IN');
select is((select onboarding_step::int from profiles),2,'resume after basic');
select throws_ok($$select save_account('settings','Changed','New','en-IN',array[gen_random_uuid()])$$,'23514',null,'invalid target');
select is((select full_name from profiles),'Example','atomic rollback');
select is((select count(*) from available_targets()),0::bigint,'development catalog hidden');
reset role;
-- Isolated synthetic configuration. Never promote these fixtures to seed data.
update exam_families set development_only=false where slug='osssc-recruitment';
insert into private.source_references(title,url,verified_at,official)
 values('Synthetic test only','https://fixture.invalid/test',now(),true);
insert into exam_cycles(exam_id,label) select id,'Test' from exams where slug='demo-a';
insert into exam_patterns(cycle_id,revision,source_id,duration_seconds,question_count,maximum_marks,languages)
 select id,1,(select id from private.source_references where url='https://fixture.invalid/test'),60,1,1,array['en-IN']
 from exam_cycles where label='Test';
insert into exam_sections(pattern_id,position,title,question_count,correct_marks,qualifying,counts_for_merit)
 select id,1,'Test',1,1,false,true from exam_patterns where cycle_id in(select id from exam_cycles where label='Test');
update exam_patterns set state='verified' where cycle_id in(select id from exam_cycles where label='Test');
insert into private.user_roles(user_id,role_name) values(auth.uid(),'editor');
set local role authenticated;
select ok('editor' in (select my_roles()),'grant visible');
select is((select count(*) from available_targets()),1::bigint,'verified individual target');
-- Mirror the single-target route under ordinary authenticated grants.
insert into user_target_exams(user_id,exam_id) select auth.uid(),id from available_targets();
select is((select count(*) from user_target_exams),1::bigint,'student can add verified target');
select throws_ok($$insert into user_target_exams(user_id,exam_id) select auth.uid(),id from available_targets()$$,'23505',null,'duplicate insert rejected');
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000002"}';
select is((select count(*) from user_target_exams),0::bigint,'another student cannot see selection');
delete from user_target_exams where exam_id in (select id from available_targets());
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000001"}';
select is((select count(*) from user_target_exams),1::bigint,'another student cannot remove selection');
delete from user_target_exams where user_id=auth.uid() and exam_id in (select id from available_targets());
select is((select count(*) from user_target_exams),0::bigint,'owner can remove last selection');
select save_account('targets',p_targets=>array(select id from available_targets())||array(select id from available_targets()));
select is((select count(*) from user_target_exams),1::bigint,'deduplicated');
select save_account('finish');
select ok((select onboarding_completed_at is not null from profiles),'completion recorded');
select save_account('settings','New','Display','en-IN');
select is((select count(*) from user_target_exams),0::bigint,'clear selections');
reset role;
delete from private.user_roles where user_id=auth.uid() and role_name='editor';
set local role authenticated;
select is(array(select my_roles()),array['student'],'revocation immediate');
reset role;
select * from finish();
rollback;
