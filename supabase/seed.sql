-- Local fixtures only. These entries contain no verified recruitment rules.
insert into public.exam_authorities(code,name,published) values
 ('OPSC','Odisha Public Service Commission',true),
 ('OSSC','Odisha Staff Selection Commission',true),
 ('OSSSC','Odisha Sub-ordinate Staff Selection Commission',true),
 ('OAVS','Odisha Adarsha Vidyalaya Sangathan',true)
on conflict do nothing;

insert into public.exam_families(id,authority,slug,category,name_en,name_or,summary_en,summary_or,published,development_only)
values
 ('10000000-0000-4000-8000-000000000001','OPSC','opsc-aso','exam','Demo OPSC ASO','ନମୁନା ଏଏସ୍‌ଓ','Local fixture','ସ୍ଥାନୀୟ ନମୁନା',true,true),
 ('10000000-0000-4000-8000-000000000002','OSSC','ossc-cgl','series','Demo OSSC CGL','ନମୁନା ସିଜିଏଲ୍','Local fixture','ସ୍ଥାନୀୟ ନମୁନା',true,true),
 ('10000000-0000-4000-8000-000000000003','OSSSC','osssc-recruitment','category','Demo OSSSC','ନମୁନା ଓଏସ୍‌ଏସ୍‌ଏସ୍‌ସି','Multiple recruitments','ବିଭିନ୍ନ ନିଯୁକ୍ତି',true,true),
 ('10000000-0000-4000-8000-000000000004','OAVS','oavs-tgt-social-studies','teaching','Demo OAVS','ନମୁନା ଓଏଭିଏସ୍','Local draft','ସ୍ଥାନୀୟ ନମୁନା',false,true)
on conflict do nothing;
insert into public.exams(id,family_id,slug,title,published) values
 ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','demo-a','Synthetic recruitment A',true),
 ('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','demo-b','Synthetic recruitment B',false)
on conflict do nothing;
insert into public.subjects values
 ('30000000-0000-4000-8000-000000000001','quantitative-aptitude','Quantitative aptitude'),
 ('30000000-0000-4000-8000-000000000002','reasoning','Reasoning')
on conflict do nothing;
insert into public.topics values
 ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',null,'arithmetic','Arithmetic'),
 ('40000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001','addition','Addition')
on conflict do nothing;
insert into public.exam_topics values ('20000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000002') on conflict do nothing;

do $$
declare
  q uuid := '50000000-0000-4000-8000-000000000001';
  v uuid := '60000000-0000-4000-8000-000000000001';
begin
  if exists(select from public.questions where id=q) then return; end if;
  insert into public.questions(id,provenance) values(q,'editorial_practice');
  insert into public.question_versions(id,question_id,revision,difficulty) values
    (v,q,1,'easy'),('60000000-0000-4000-8000-000000000002',q,2,'easy');
  insert into public.question_topics values(v,'40000000-0000-4000-8000-000000000002');
  insert into public.question_exams values(v,'20000000-0000-4000-8000-000000000001');
  insert into public.question_translations values
    (v,'en-IN','Synthetic practice only. What is 1 + 1?'),
    (v,'or-IN','କେବଳ ଅଭ୍ୟାସ ପାଇଁ ନମୁନା। ୧ + ୧ କେତେ?'),
    ('60000000-0000-4000-8000-000000000002','en-IN','Synthetic draft');
  insert into public.question_options values(v,1),(v,2);
  insert into public.option_translations values(v,1,'en-IN','2'),(v,2,'en-IN','3'),(v,1,'or-IN','୨'),(v,2,'or-IN','୩');
  insert into private.question_answer_keys values(v,1);
  insert into private.question_explanations values(v,'en-IN','Synthetic explanation for local testing only.');
  update public.question_versions set state='review' where id=v;
  update public.question_versions set state='verified' where id=v;
  update public.question_versions set state='published' where id=v;
end $$;
