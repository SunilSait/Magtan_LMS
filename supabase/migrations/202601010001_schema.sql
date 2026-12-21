create schema if not exists extensions;
create extension if not exists vector with schema extensions;
create schema app;
revoke all on schema app from public,anon,authenticated;
set search_path=app,extensions,public;
create table profiles(id uuid primary key references auth.users on delete cascade,name text not null check(length(name) between 1 and 100));
create table user_roles(id uuid primary key references profiles on delete cascade,role text not null default 'student' check(role in ('student','teacher','admin')));
create table permissions(role text,permission text,primary key(role,permission));
insert into permissions values ('teacher','edit_assigned'),('admin','edit_all'),('admin','publish');
create function app.new_user() returns trigger language plpgsql security definer set search_path=app,pg_temp as $$
begin
 insert into profiles values(new.id,coalesce(nullif(left(trim(new.raw_user_meta_data->>'name'),100),''),'Learner'));
 insert into user_roles(id) values(new.id);
 insert into carts(id) values(new.id);
 return new;
end $$;
create trigger enrol_profile after insert on auth.users for each row execute function app.new_user();
create table categories(name text primary key check(length(name) between 1 and 60),position serial);
create table courses(id text primary key default gen_random_uuid()::text,title text not null check(length(title) between 2 and 120),category text not null references categories,
description text not null,teacher text not null,level text not null default 'Beginner',language text not null default 'English',format text not null default 'Recorded',
hours int not null default 1 check(hours>0),price int not null default 1000 check(price between 1 and 1000000),original int check(original>price),image text not null default '/course-0.webp' check(image ~ '^(/[^/]|https://)'),
status text not null default 'draft' check(status in ('draft','review','published')),trailer text check(trailer ~ '^/previews/[A-Za-z0-9_-]+$'),featured boolean default false, preview boolean default true,skills text[] default '{}');
create table course_instructors(course text references courses,id uuid references profiles,primary key(course,id));
create table modules(id text primary key default gen_random_uuid()::text,course text not null references courses,title text not null,position int not null check(position>0),unique(course,position) deferrable initially deferred);
create table lessons(id text primary key default gen_random_uuid()::text,module text not null references modules,title text not null,position int not null check(position>0),body text not null,video_id text,embedding vector(768),unique(module,position) deferrable initially deferred);
create table lesson_resources(id uuid primary key default gen_random_uuid(),lesson text references lessons,path text not null);
create table lesson_progress(id uuid references profiles,lesson text references lessons,studied int not null default 0,seconds int not null default 0 check(seconds>=0),done boolean not null default false,primary key(id,lesson));
create table student_notes(id uuid references profiles,lesson text references lessons,body text not null,primary key(id,lesson));
create table bookmarks(id uuid references profiles,lesson text references lessons,seconds int check(seconds>=0),primary key(id,lesson,seconds));
create table wishlists(id uuid references profiles,course text references courses,primary key(id,course));
create table carts(id uuid primary key references profiles);
create table bundles(id text primary key default gen_random_uuid()::text,title text not null,price int not null check(price>0));
create table bundle_courses(bundle text references bundles,course text references courses,primary key(bundle,course));
create table subscription_plans(id text primary key default gen_random_uuid()::text,title text not null,days int not null check(days in (30,365)),price int not null check(price>0));
create view products as
 select id,title,price,'course'::text kind,array[id] courses,null::int days from courses where status='published'
 union all select b.id,b.title,b.price,'bundle',array_agg(c.id),null from bundles b join bundle_courses bc on bc.bundle=b.id join courses c on c.id=bc.course group by b.id having count(*) between 3 and 5 and bool_and(c.status='published')
 union all select id,title,price,'pass','{}',days from subscription_plans;
create table cart_items(id uuid references carts,product text,primary key(id,product));
create table coupons(code text primary key,percent int not null check(percent between 1 and 99),expires timestamptz not null);
create table orders(id uuid primary key default gen_random_uuid(),student uuid not null references profiles,amount int not null check(amount>0),status text not null default 'pending' check(status in ('pending','paid','failed','refunded','cancelled')),coupon text references coupons,provider_id text unique);
create table mandates(id text primary key,student uuid not null references profiles,plan text not null references subscription_plans,state text not null default 'created',initial_order uuid unique not null references orders);
create table order_items(order_id uuid references orders,product text,title text not null,amount int not null,courses text[] not null,days int,primary key(order_id,product));
create table payments(id text primary key,order_id uuid unique not null references orders,amount int not null);
create table refunds(id text primary key,payment text not null references payments,amount int not null check(amount>0));
create table coupon_redemptions(code text references coupons,student uuid references profiles,order_id uuid references orders,primary key(code,student));
create table enrolments(student uuid references profiles,course text references courses,order_id uuid references orders,primary key(student,course,order_id));
create table subscriptions(order_id uuid primary key references orders,student uuid references profiles,expires timestamptz not null);
create table quizzes(id text primary key default gen_random_uuid()::text,course text references courses,title text not null,passing int not null default 70 check(passing between 1 and 100),minutes int not null default 15 check(minutes between 1 and 240),attempts int not null default 3 check(attempts between 1 and 50));
create table questions(id text primary key default gen_random_uuid()::text,quiz text not null references quizzes,prompt text not null,kind text not null check(kind in ('single','multiple','boolean','short')),answer text[] not null check(cardinality(answer)>0));
create table question_options(question text references questions,label text,primary key(question,label));
create table quiz_attempts(id uuid primary key default gen_random_uuid(),quiz text references quizzes,student uuid references profiles,expires timestamptz not null,score int check(score between 0 and 100));
create table quiz_answers(attempt uuid references quiz_attempts,question text references questions,answer text[],primary key(attempt,question));
create table assignments(id text primary key default gen_random_uuid()::text,course text references courses,title text not null,body text not null,deadline timestamptz);
create table submissions(id uuid primary key default gen_random_uuid(),assignment text references assignments,student uuid references profiles,url text,file text,share_link boolean not null default false,unique(assignment,student));
create table peer_reviews(submission uuid references submissions on delete cascade,reviewer uuid references profiles,body text not null check(length(body) between 2 and 2000),primary key(submission,reviewer));
create table grades(submission uuid primary key references submissions on delete cascade,teacher uuid references profiles,marks int not null check(marks between 0 and 100),feedback text);
create table live_classes(id uuid primary key default gen_random_uuid(),course text references courses,title text not null,starts timestamptz not null,meeting_id text,join_url text check(join_url ~ '^https://([a-z0-9-]+\.)*zoom\.us/'),cancelled boolean not null default false,replay text references lessons);
create table reminders(class_id uuid references live_classes,student uuid references profiles,starts timestamptz,primary key(class_id,student,starts));
create table class_attendance(class_id uuid references live_classes,student uuid references profiles,primary key(class_id,student));
create table discussions(id uuid primary key default gen_random_uuid(),course text references courses,student uuid references profiles,body text not null);
create table discussion_replies(id uuid primary key default gen_random_uuid(),parent uuid references discussions on delete cascade,student uuid references profiles,body text not null);
create table reviews(course text references courses,student uuid references profiles,rating int not null check(rating between 1 and 5),body text,primary key(course,student));
create table announcements(id uuid primary key default gen_random_uuid(),course text references courses,student uuid references profiles,body text not null);
create table certificates(id uuid primary key default gen_random_uuid(),student uuid references profiles,course text references courses,name text not null,title text not null,revoked boolean default false,unique(student,course));
create table notifications(id uuid primary key default gen_random_uuid(),student uuid references profiles,body text not null);
create table ai_conversations(id uuid primary key default gen_random_uuid(),course text references courses,student uuid references profiles,unique(course,student));
create table ai_messages(id uuid primary key default gen_random_uuid(),conversation uuid references ai_conversations,question text not null,answer text not null);
create table ai_usage(id uuid primary key default gen_random_uuid(),student uuid references profiles,tokens int default 0);
create table support_tickets(id uuid primary key default gen_random_uuid(),student uuid references profiles,email text not null,body text not null,status text default 'open');
create table audit_logs(id uuid primary key default gen_random_uuid(),actor uuid references profiles,action text not null,subject text);
create table platform_settings(key text primary key,value text not null);
insert into platform_settings values('daily_limit','25');
insert into platform_settings values('headline','Build skills that'),('headline_emphasis','move you forward.'),('intro','Learn from industry experts with practical courses, live classes, and real-world projects. At your own pace.');
create table webhook_events(id text primary key);
create table receipts(order_id uuid primary key references orders,sent boolean not null default false);
create index on orders(student);create index on course_instructors(id);create index on quiz_attempts(student,quiz);
create index on subscriptions(student,expires);create index on submissions(student);create index on discussions(course);
create function app.touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
do $$declare t text;begin
 for t in select tablename from pg_tables where schemaname='app' loop
 execute format('alter table app.%I add created_at timestamptz not null default now(),add updated_at timestamptz not null default now()',t);
 execute format('alter table app.%I enable row level security',t);
 execute format('create trigger stamp before update on app.%I for each row execute function app.touch()',t);
 end loop;
end $$;
create index on ai_usage(student,created_at);
create index on audit_logs(actor,created_at);
create function app.staff() returns text stable language sql security definer set search_path=app,pg_temp as $$
 select role from user_roles where id=auth.uid() and auth.jwt()->>'aal'='aal2'
$$;
create function app.edit(cid text) returns boolean stable language sql security definer set search_path=app,pg_temp as $$
 select coalesce(staff()='admin' or (staff()='teacher' and exists(select from course_instructors where id=auth.uid() and course=cid)),false)
$$;
create function app.paid(cid text) returns boolean stable language sql security definer set search_path=app,pg_temp as $$
 select exists(select from enrolments e join orders o on e.order_id=o.id where e.student=auth.uid() and e.course=cid and o.status='paid')
 or exists(select from subscriptions s join orders o on o.id=s.order_id where s.student=auth.uid() and o.status='paid' and s.expires>now())
$$;
create function app.access(cid text) returns boolean stable language sql security definer set search_path=app,pg_temp as $$
 select edit(cid) or (paid(cid) and exists(select from courses where id=cid and status='published'))
$$;
create function app.unlocked(lid text) returns boolean stable language sql security definer set search_path=app,pg_temp as $$
 select auth.uid() is not null and exists(select from lessons l join modules m on m.id=l.module join courses c on c.id=m.course where l.id=lid and (access(c.id) or (c.status='published' and c.preview and m.position=1)))
$$;
reset search_path;
