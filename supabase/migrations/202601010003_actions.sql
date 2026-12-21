create function app.quote(items text[],code_in text) returns integer language plpgsql set search_path=app,pg_temp as $$
declare n int; total int; discount int:=0;
begin
 select count(*),sum(price) into n,total from products where id=any(items);
 if n=0 or n<>cardinality(items) or n>50 then raise exception 'Invalid cart'; end if;
 if code_in is not null then
 select percent into discount from coupons where code=code_in and expires>now();
 if not found or exists(select from coupon_redemptions where student=auth.uid() and code=code_in) then raise exception 'Coupon invalid or already used'; end if;
 end if;
 return greatest(1,round(total*(100-discount)/100.0));
end $$;
create function public.lms(action text,p jsonb default '{}') returns jsonb language plpgsql security definer set search_path=app,pg_temp as $$
declare
 u uuid:=auth.uid(); k text:=p->>'id'; cid text:=p->>'course'; title_in text:=nullif(trim(p->>'title'),''); body_in text:=nullif(trim(p->>'body'),'');
 admin boolean:=coalesce(staff()='admin',false); editor boolean:=edit(cid); quiz_row quizzes; attempt quiz_attempts; order_row orders;
 correct int:=0; num int:=0; q questions; answers text[]; items text[]; code_in text:=nullif(upper(trim(p->>'coupon')),''); amount_due int;
begin
 if action='snapshot' then return snapshot(); end if;
 if action='verify' then return (select jsonb_build_object('name',name,'title',title,'created_at',created_at,'id',id,'revoked',revoked) from certificates where id::text=lower(k));end if;
 if length(p::text)>50000 then raise exception 'Input too large'; end if;
 if action='ticket' then
 if length(body_in) not between 5 and 2000 or (p->>'email') !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' then raise exception 'Enter a valid email and message';end if;
 if (select count(*) from support_tickets where email=p->>'email' and created_at>now()-interval '1 hour')>=5 then raise exception 'Too many requests';end if;
 insert into support_tickets(student,email,body) values(u,p->>'email',body_in);return 'true';end if;
 if u is null then raise exception 'Sign in required';end if;
 perform 1 from profiles where id=u for update;
 if not found then raise exception 'Account not found';end if;
 if (select count(*) from audit_logs where actor=u and created_at>now()-interval '1 minute')>=100 then raise exception 'Try again in a minute';end if;
 insert into audit_logs(actor,action,subject) values(u,action,coalesce(k,cid));
 case
 when action='profile' then update profiles set name=title_in where id=u;
 when action='wish' and exists(select from courses where id=k and status='published') then
 delete from wishlists where id=u and course=k;if not found then insert into wishlists(id,course) values(u,k);end if;
 when action='cart' and exists(select from products where id=k) then
 delete from cart_items where id=u and product=k;if not found then insert into cart_items(id,product) values(u,k);end if;
 when action='heartbeat' and unlocked(k) then
 update lesson_progress set studied=studied+30 where id=u and lesson=k and updated_at<now()-interval '25 seconds';
 when action='content' and admin then
 update platform_settings set value=left(trim(p->>key),300) where key in ('headline','headline_emphasis','intro') and length(trim(p->>key))>0;
 when action='resolve' and admin then
 update support_tickets set status='closed' where id::text in(select jsonb_array_elements_text(p->'items'));
 when action='progress' and unlocked(k) then
 insert into lesson_progress(id,lesson,seconds,done) values(u,k,coalesce((p->>'seconds')::int,0),coalesce((p->>'done')::boolean,false))
 on conflict(id,lesson) do update set seconds=coalesce((p->>'seconds')::int,lesson_progress.seconds),done=excluded.done or lesson_progress.done;
 when action='note' and unlocked(k) then
 insert into student_notes(id,lesson,body) values(u,k,coalesce(body_in,'')) on conflict(id,lesson) do update set body=excluded.body;
 when action='bookmark' and unlocked(k) then
 insert into bookmarks(id,lesson,seconds) values(u,k,(p->>'seconds')::int) on conflict do nothing;
 when action='draft' and staff() in ('teacher','admin') then
 insert into courses(title,category,description,teacher) select title_in,p->>'category',body_in,name from profiles where id=u returning id into cid;
 insert into course_instructors(course,id) values(cid,u);
 when action='category' and admin then insert into categories(name) values(title_in);
 when action='role' and admin and k<>u::text then
 update user_roles set role=p->>'role' where id=k::uuid and role<>'admin' and p->>'role' in ('teacher','student');
 when action='assign' and admin then insert into course_instructors(course,id) values(cid,k::uuid) on conflict do nothing;
 when action='price' and admin then update courses set price=(p->>'price')::int,original=null where id=cid;
 when action='status' and editor and (admin or (p->>'status'='review' and exists(select from courses where id=cid and status='draft'))) then
 if p->>'status'='published' and not exists(select from modules m join lessons l on l.module=m.id where m.course=cid and m.position=1) then raise exception 'Add a first module and lesson before publishing';end if;
 update courses set status=p->>'status' where id=cid;
 when action='class' and editor then
 insert into live_classes(course,title,starts,join_url) values(cid,title_in,(p->>'starts')::timestamptz,nullif(p->>'url',''));
 when action='replay' and editor then
 if not exists(select from lessons l join modules m on m.id=l.module where m.course=cid and l.id=p->>'lesson' and l.video_id is not null and m.position>1) then raise exception 'Select a protected video lesson';end if;
 update live_classes set replay=p->>'lesson' where id=k::uuid and course=cid;
 when action='schedule' and editor then
 update live_classes set cancelled=coalesce((p->>'cancel')::boolean,false),starts=coalesce((p->>'starts')::timestamptz,starts) where id=k::uuid and course=cid;
 when action='join' and access(cid) then
 select join_url into body_in from live_classes where id=k::uuid and course=cid and not cancelled and now() between starts-interval '15 minutes' and starts+interval '3 hours';
 if body_in is null then raise exception 'Meeting unavailable. Join from 15 minutes before class.'; end if;
 insert into class_attendance(class_id,student) values(k::uuid,u) on conflict do nothing;
 return to_jsonb(body_in);
 when action='announce' and editor then insert into announcements(student,course,body) values(u,cid,body_in);
 when action='moderate' and editor then delete from discussions where course=cid and id=k::uuid;
 when action='discuss' and access(cid) then
 if k is null then insert into discussions(course,student,body) values(cid,u,body_in);
 else insert into discussion_replies(parent,student,body) select id,u,body_in from discussions where id=k::uuid and course=cid;end if;
 when action='review' and paid(cid) and access(cid) then
 insert into reviews(student,course,body,rating) values(u,cid,body_in,(p->>'rating')::int) on conflict(course,student) do update set body=excluded.body,rating=excluded.rating;
 when action='grade' and exists(select from submissions s join assignments a on s.assignment=a.id where s.id=k::uuid and edit(a.course)) then
 insert into grades(submission,teacher,marks,feedback) values(k::uuid,u,(p->>'marks')::int,body_in) on conflict(submission) do update set marks=excluded.marks,teacher=u,feedback=body_in;
 insert into notifications(student,body) select student,'Your assignment was graded.' from submissions where id=k::uuid;
 when action='peer_review' and exists(select from submissions s join assignments a on s.assignment=a.id where s.id=k::uuid and s.share_link and s.url is not null and s.student<>u and access(a.course)) then
 insert into peer_reviews(submission,reviewer,body) values(k::uuid,u,body_in) on conflict(submission,reviewer) do update set body=excluded.body;
 when action='submit' and exists(select from assignments where id=k and access(course) and (deadline is null or deadline>=now())) then
 if coalesce(p->>'url','') !~ '^https://[^ ]+' and coalesce(p->>'file','') not like u::text||'/%' then raise exception 'Provide an HTTPS link or upload';end if;
 if nullif(p->>'file','') is not null and ((p->>'file') not like u::text||'/%' or not exists(select from storage.objects where bucket_id='learning' and name=p->>'file')) then raise exception 'Invalid file';end if;
 insert into submissions(assignment,student,url,file,share_link) values(k,u,case when p->>'url' like 'https://%' then p->>'url' end,nullif(p->>'file',''),coalesce((p->>'share')::boolean,false))
 on conflict(assignment,student) do update set url=excluded.url,file=excluded.file,share_link=excluded.share_link returning id::text into cid;
 delete from grades where submission=cid::uuid;
 delete from peer_reviews where submission=cid::uuid;
 when action='begin' then
 select * into quiz_row from quizzes where id=k and access(course);
 if not found then raise exception 'Quiz unavailable';end if;
 select * into attempt from quiz_attempts where student=u and quiz=k and score is null and expires>now();
 if not found then
 if (select count(*) from quiz_attempts where student=u and quiz=k)>=quiz_row.attempts then raise exception 'Attempt limit reached';end if;
 insert into quiz_attempts(student,quiz,expires) values(u,k,now()+make_interval(mins=>quiz_row.minutes)) returning * into attempt;
 end if;
 return jsonb_build_object('attempt',attempt.id,'expires',attempt.expires,'questions',(select jsonb_agg(jsonb_build_object('id',x.id,'prompt',x.prompt,'kind',x.kind,'options',array(select label from question_options where question=x.id))) from questions x where quiz=k));
 when action='finish' then
 select * into attempt from quiz_attempts where id=k::uuid and student=u and score is null and expires>now() for update;
 if not found or not exists(select from quizzes where id=attempt.quiz and access(course)) then raise exception 'Expired or invalid attempt';end if;
 for q in select * from questions where quiz=attempt.quiz loop
 num:=num+1;
 answers:=array(select distinct lower(trim(value)) from jsonb_array_elements_text(p->'answers'->q.id) where value is not null order by 1);
 insert into quiz_answers(attempt,question,answer) values(attempt.id,q.id,answers);
 if answers=array(select distinct lower(trim(x)) from unnest(q.answer) x order by 1) then correct:=correct+1; end if;
 end loop;
 update quiz_attempts set score=correct*100/num where id=attempt.id;
 when action='certificate' and paid(cid) and access(cid) then
 if not exists(select from modules where course=cid) or exists(select from modules m join lessons l on l.module=m.id where m.course=cid and not exists(select from lesson_progress where lesson=l.id and id=u and done))
 or exists(select from quizzes z where course=cid and not exists(select from quiz_attempts where quiz=z.id and student=u and score>=z.passing))
 or exists(select from assignments a where course=cid and not exists(select from submissions s join grades g on g.submission=s.id where s.assignment=a.id and s.student=u and g.marks>=50))
 then raise exception 'Finish all lessons, pass quizzes and earn 50%% on projects first.';end if;
 insert into certificates(student,course,name,title) select u,cid,pr.name,c.title from profiles pr,courses c where pr.id=u and c.id=cid on conflict do nothing;
 when action='revoke' and admin then update certificates set revoked=true where id=k::uuid;
 when action='close' and admin then update support_tickets set status='closed' where id=k::uuid;
 when action='limit' and admin and (p->>'limit')::int between 1 and 500 then update platform_settings set value=p->>'limit' where key='daily_limit';
 when action='coupon' and admin then insert into coupons(code,percent,expires) values(code_in,(p->>'percent')::int,(p->>'expires')::timestamptz);
 when action='bundle' and admin then
 items:=array(select distinct jsonb_array_elements_text(p->'items'));
 if cardinality(items) not between 3 and 5 then raise exception 'Select 3 to 5 courses';end if;
 insert into bundles(title,price) values(title_in,(p->>'price')::int) returning id into k;
 insert into bundle_courses(bundle,course) select k,unnest(items);
 when action='pass' and admin then insert into subscription_plans(title,price,days) values(title_in,(p->>'price')::int,(p->>'days')::int);
 when action in ('quote','order') then
 items:=array(select jsonb_array_elements_text(p->'items'));
 lock table courses,bundles,subscription_plans,bundle_courses,coupons in share mode;
 amount_due:=quote(items,code_in);
 if action='quote' then return to_jsonb(amount_due);end if;
 insert into orders(student,amount,coupon) values(u,amount_due,code_in) returning * into order_row;
 insert into order_items(order_id,product,title,amount,courses,days) select order_row.id,id,title,price,courses,days from products where id=any(items);
 return jsonb_build_object('id',order_row.id,'amount',amount_due*100);
 when editor and exists(select from courses where id=cid and status='draft') then
 case action
 when 'details' then update courses set title=title_in,description=body_in,image=p->>'image',trailer=nullif(p->>'trailer','') where id=cid;
 when 'module' then insert into modules(course,title,position) select cid,title_in,count(*)+1 from modules where course=cid;
 when 'lesson' then
 if not exists(select from modules where id=k and course=cid) then raise exception 'Invalid module';end if;
 insert into lessons(module,title,body,position,video_id) select k,title_in,body_in,count(*)+1,nullif(p->>'video','') from lessons where module=k;
 when 'resource' then
 if (p->>'path') not like u::text||'/%' or not exists(select from storage.objects where bucket_id='learning' and name=p->>'path') then raise exception 'Invalid upload';end if;
 insert into lesson_resources(lesson,path) select l.id,p->>'path' from lessons l join modules m on m.id=l.module where m.course=cid and l.id=k;
 when 'lesson_move' then
 if not exists(select from lessons l join modules m on m.id=l.module where l.id=k and m.course=cid and l.position>1) then raise exception 'Invalid lesson';end if;
 update lessons set position=case when id=k then position-1 else position+1 end where module=(select module from lessons where id=k) and (id=k or position=(select position-1 from lessons where id=k));
 when 'move' then
 if not exists(select from modules where course=cid and id=k) or not exists(select from modules where course=cid and position=(p->>'position')::int) then raise exception 'Invalid position';end if;
 update modules set position=case when id=k then (p->>'position')::int else (select position from modules where id=k and course=cid) end where course=cid and (id=k or position=(p->>'position')::int);
 when 'assignment' then insert into assignments(course,title,body,deadline) values(cid,title_in,body_in,nullif(p->>'deadline','')::timestamptz);
 when 'quiz' then
 if nullif(k,'') is null then
 insert into quizzes(course,title,minutes,attempts,passing) values(cid,title_in,(p->>'minutes')::int,(p->>'attempts')::int,(p->>'passing')::int) returning id into k;
 elsif not exists(select from quizzes where id=k and course=cid) then raise exception 'Invalid quiz';end if;
 if p->>'kind'='boolean' then p:=p||jsonb_build_object('options','True|False');end if;
 if p->>'kind'<>'multiple' and position('|' in (p->>'answer'))>0 then raise exception 'Only multi-select can have several answers';end if;
 if p->>'kind'<>'short' and (coalesce(cardinality(string_to_array(p->>'options','|')),0)<2 or not (string_to_array(p->>'answer','|') <@ string_to_array(p->>'options','|'))) then raise exception 'Provide at least two choices containing the correct answers';end if;
 insert into questions(quiz,prompt,kind,answer) values(k,body_in,p->>'kind',string_to_array(p->>'answer','|')) returning id into k;
 insert into question_options(question,label) select k,unnest(string_to_array(p->>'options','|'));
 else raise exception 'Unknown operation';end case;
 else raise exception 'Permission denied or content unavailable';
 end case;
 return 'true';
end $$;
revoke all on function public.lms(text,jsonb) from public;
grant execute on function public.lms(text,jsonb) to anon,authenticated;
