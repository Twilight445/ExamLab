begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id) values
 ('81000000-0000-4000-8000-000000000011'),
 ('81000000-0000-4000-8000-000000000012');
set local role anon;
select throws_ok('select practice_mock(''read'')','42501',null,'anonymous denied');
set local role authenticated;
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000011"}';
select set_config('test.attempt',practice_mock('start')->>'id',true);
select is(practice_mock('start')->>'id',current_setting('test.attempt'),'one active attempt');
select throws_ok($$select practice_mock('save',current_setting('test.attempt')::uuid,0,4,false)$$,'23514',null,'invalid option');
select practice_mock('save',current_setting('test.attempt')::uuid,0,1,true);
select is(practice_mock('read')#>>'{answers,0}','1','resume');
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000012"}';
select throws_ok($$select practice_mock('submit',current_setting('test.attempt')::uuid)$$,'42501',null,'owner only');
select practice_mock('start');
reset role;
update private.practice_attempts set started_at=now()-interval '21 minutes' where student='81000000-0000-4000-8000-000000000012';
set local role authenticated;
select is(practice_mock('read')->>'done','true','expiry');
set local request.jwt.claims='{"sub":"81000000-0000-4000-8000-000000000011"}';
select practice_mock('submit',current_setting('test.attempt')::uuid);
select is(practice_mock('submit',current_setting('test.attempt')::uuid)->>'done','true','repeat submission');
select is(practice_mock('save',current_setting('test.attempt')::uuid,0,3,false)#>>'{answers,0}','1','final answers frozen');
select * from finish();
rollback;
