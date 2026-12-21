create function app.snapshot() returns jsonb stable language sql security definer set search_path=app,pg_temp as $$
select jsonb_build_object(
 'me',(select jsonb_build_object('id',u,'name',name,'role',role,'privileged',role='student' or staff() is not null) from profiles join user_roles using(id) where id=u),
 'categories',array(select name from categories order by position),
 'wishlist',array(select course from wishlists where id=u),
 'cart',array(select product from cart_items join products on products.id=product where cart_items.id=u),
 'mandates',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'title',s.title,'state',m.state)) from mandates m join subscription_plans s on s.id=m.plan where m.student=u or admin),'[]'::jsonb),
 'subscription',(select max(expires) from subscriptions where student=u and expires>now()),
 'notifications',array(select body from notifications where student=u order by created_at desc),
 'content',(select jsonb_object_agg(key,value) from platform_settings where key in ('headline','headline_emphasis','intro')),
 'study',(select coalesce(sum(studied),0) from lesson_progress where id=u),
 'activity',coalesce((select jsonb_agg(t) from (select lp.updated_at,l.title,lp.done,l.id,m.course from lesson_progress lp join lessons l on lp.lesson=l.id join modules m on m.id=l.module where lp.id=u and unlocked(l.id) order by lp.updated_at desc limit 5)t),'[]'::jsonb),
 'learners',coalesce((select jsonb_agg(t) from (select m.course,p.name,count(*) filter(where lp.done) completed,max(lp.updated_at) last_seen from lesson_progress lp join profiles p on lp.id=p.id join lessons l on l.id=lp.lesson join modules m on m.id=l.module where edit(m.course) group by p.id,m.course)t),'[]'::jsonb),
 'metrics',case when admin then jsonb_build_object('Active students',(select count(distinct lp.id) from lesson_progress lp join user_roles r using(id) where r.role='student' and lp.updated_at>now()-interval '30 days'),
 'Storage objects',(select count(*) from storage.objects where bucket_id='learning'),
 'Active passes',(select count(distinct student) from subscriptions where expires>now()),'AI requests',(select count(*) from ai_usage),'Tokens',(select coalesce(sum(tokens),0) from ai_usage),'Attendances',(select count(*) from class_attendance),'Completions',(select count(*) from certificates where not revoked)) else '{}'::jsonb end,
 'courses',coalesce((select jsonb_agg(row_data) from (
    select c.*,edit(c.id) can_edit,access(c.id) paid,exists(select from lesson_progress lp join lessons l on l.id=lp.lesson join modules m on m.id=l.module where lp.id=u and m.course=c.id) enrolled,(select round(avg(rating),1) from reviews where course=c.id) rating,(select count(*) from enrolments where course=c.id and created_at>now()-interval '30 days') popularity from courses c where status='published' or edit(c.id) order by c.created_at desc,c.id
 ) row_data),'[]'::jsonb),
 'modules',coalesce((select jsonb_agg(row_data) from (
    select m.* from modules m join courses c on c.id=m.course where c.status='published' or edit(c.id) order by m.position
 ) row_data),'[]'::jsonb),
 'lessons',coalesce((select jsonb_agg(row_data) from (
    select l.id,l.module,l.position,l.title,m.course,unlocked(l.id) unlocked,case when unlocked(l.id) then l.body end body,l.video_id is not null video,coalesce(lp.done,false) done,coalesce(lp.seconds,0) seconds,coalesce(n.body,'') notes,array(select seconds from bookmarks where id=u and lesson=l.id order by seconds) bookmarks,array(select path from lesson_resources where lesson=l.id and unlocked(l.id)) resources from lessons l join modules m on m.id=l.module join courses c on c.id=m.course left join lesson_progress lp on lp.id=u and lp.lesson=l.id left join student_notes n on n.id=u and n.lesson=l.id where c.status='published' or edit(c.id) order by m.position,l.position
 ) row_data),'[]'::jsonb),
 'products',coalesce((select jsonb_agg(row_data) from (
    select * from products order by price
 ) row_data),'[]'::jsonb),
 'classes',coalesce((select jsonb_agg(row_data) from (
    select id,course,title,starts,cancelled,case when access(course) then replay end replay from live_classes where course in(select id from courses where status='published' or edit(id)) order by starts
 ) row_data),'[]'::jsonb),
 'posts',coalesce((select jsonb_agg(row_data) from (
    select d.id,d.course,d.body,p.name author,d.created_at,null::uuid parent from discussions d join profiles p on p.id=d.student where access(d.course) union all select r.id,d.course,r.body,p.name,r.created_at,d.id from discussion_replies r join discussions d on d.id=r.parent join profiles p on p.id=r.student where access(d.course) order by created_at
 ) row_data),'[]'::jsonb),
 'reviews',coalesce((select jsonb_agg(row_data) from (
    select r.course||r.student id,r.course,r.body,r.rating,left(p.name,1)||'.' author,r.created_at from reviews r join profiles p on p.id=r.student where r.course in(select id from courses where status='published')
 ) row_data),'[]'::jsonb),
 'announcements',coalesce((select jsonb_agg(row_data) from (
    select a.id,a.course,a.body,p.name author,a.created_at from announcements a join profiles p on p.id=a.student where access(a.course)
 ) row_data),'[]'::jsonb),
 'quizzes',coalesce((select jsonb_agg(row_data) from (
    select q.* from quizzes q where access(course)
 ) row_data),'[]'::jsonb),
 'attempts',coalesce((select jsonb_agg(row_data) from (
    select id,quiz,expires,score,created_at from quiz_attempts where student=u order by created_at desc
 ) row_data),'[]'::jsonb),
 'assignments',coalesce((select jsonb_agg(row_data) from (
    select * from assignments where access(course)
 ) row_data),'[]'::jsonb),
 'peer_projects',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'assignment',s.assignment,'url',s.url)) from submissions s join assignments a on s.assignment=a.id where s.share_link and s.url is not null and s.student<>u and access(a.course)),'[]'::jsonb),
 'submissions',coalesce((select jsonb_agg(row_data) from (
    select s.*,g.marks,g.feedback,array(select body from peer_reviews where submission=s.id) peer_feedback from submissions s left join grades g on g.submission=s.id join assignments a on a.id=s.assignment where s.student=u or edit(a.course)
 ) row_data),'[]'::jsonb),
 'orders',coalesce((select jsonb_agg(row_data) from (
    select o.id,string_agg(i.title,', ') title,o.amount,o.status,o.created_at from orders o join order_items i on i.order_id=o.id where o.student=u or admin group by o.id order by o.created_at desc
 ) row_data),'[]'::jsonb),
 'certificates',coalesce((select jsonb_agg(row_data) from (
    select id,name,title,revoked,created_at from certificates where student=u or admin
 ) row_data),'[]'::jsonb),
 'users',coalesce((select jsonb_agg(row_data) from (
    select p.id,p.name,r.role from profiles p join user_roles r using(id) where admin
 ) row_data),'[]'::jsonb),
 'logs',coalesce((select jsonb_agg(row_data) from (
    select action,created_at from audit_logs where admin order by created_at desc limit 100
 ) row_data),'[]'::jsonb),
 'messages',coalesce((select jsonb_agg(row_data) from (
    select course,question,answer from ai_messages m join ai_conversations c on m.conversation=c.id where student=u and access(course) order by m.created_at
 ) row_data),'[]'::jsonb),
 'tickets',coalesce((select jsonb_agg(row_data) from (
    select id,body,status,case when admin then email end email from support_tickets where student=u or admin
 ) row_data),'[]'::jsonb)
) from (select auth.uid() u,coalesce(staff()='admin',false) admin) ctx
$$;
