create function public.class_reminders(sent_class uuid default null,sent_student uuid default null,sent_start timestamptz default null)
returns jsonb language plpgsql security definer set search_path=app,pg_temp as $$
begin
 if sent_class is not null then
 insert into reminders(class_id,student,starts) values(sent_class,sent_student,sent_start) on conflict do nothing;
 return 'true';
 end if;
 return coalesce((select jsonb_agg(t) from (
 select distinct l.id class_id,u.id student,u.email,l.title,l.starts from live_classes l
 join courses c on c.id=l.course and c.status='published'
 join auth.users u on exists(select from enrolments e where e.course=l.course and e.student=u.id)
 or exists(select from subscriptions s where s.student=u.id and s.expires>l.starts)
 where l.starts between now() and now()+interval '1 hour' and not l.cancelled
 and not exists(select from reminders r where r.class_id=l.id and r.student=u.id and r.starts=l.starts)
 order by l.starts limit 20)t),'[]'::jsonb);
end$$;
revoke all on function public.class_reminders from public,anon,authenticated;
grant execute on function public.class_reminders to service_role;
