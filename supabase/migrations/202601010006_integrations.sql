create function public.course_service(op text,p jsonb) returns jsonb language plpgsql security definer set search_path=app,extensions,pg_temp as $$
declare u uuid:=auth.uid();cid text:=p->>'course';rid uuid;vid text;
begin
 if u is null then raise exception 'Unauthorised';end if;
 if op='video' and unlocked(p->>'id') then
 select video_id into vid from lessons where id=p->>'id';
 return to_jsonb(vid);
 end if;
 if not access(cid) then raise exception 'Permission denied';end if;
 if op='zoom' and edit(cid) then return 'true';end if;
 if op='reserve' then
 perform 1 from profiles where id=u for update;
 if exists(select from quiz_attempts where student=u and score is null and expires>now()) then return jsonb_build_object('hint',true);end if;
 if (select count(*) from ai_usage where student=u and created_at>now()-interval '1 minute')>=5 or
 (select count(*) from ai_usage where student=u and (created_at at time zone 'Asia/Kolkata')::date=(now() at time zone 'Asia/Kolkata')::date)>=(select value::int from platform_settings where key='daily_limit') then raise exception 'Usage limit exceeded';end if;
 insert into ai_usage(student) values(u) returning id into rid;
 return jsonb_build_object('id',rid);
 end if;
 raise exception 'Invalid operation';
end$$;
create function public.ai_service(op text,actor uuid,cid text,p jsonb) returns jsonb language plpgsql security definer set search_path=app,extensions,pg_temp as $$
declare rid uuid;
begin
 if op='materials' then
 return (select jsonb_agg(source) from (select l.id,l.title,left(l.body,4000) body,l.embedding is null missing from lessons l join modules m on m.id=l.module where m.course=cid order by l.embedding <=> (p->>'embedding')::vector limit 5) source);
 elsif op='index' then
 update lessons set embedding=(p->>'embedding')::vector where id=p->>'lesson' and module in(select id from modules where course=cid);
 elsif op='save' then
 update ai_usage set tokens=(p->>'tokens')::int where id=(p->>'id')::uuid and student=actor;
 insert into ai_conversations(course,student) values(cid,actor) on conflict(course,student) do update set student=actor returning id into rid;
 insert into ai_messages(conversation,question,answer) values(rid,p->>'question',p->>'answer');
 end if;
 return 'true';
end$$;
revoke all on function public.course_service from public,anon;
grant execute on function public.course_service to authenticated;
revoke all on function public.ai_service from public,anon,authenticated;
grant execute on function public.ai_service to service_role;
