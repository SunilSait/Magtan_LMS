import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { readFileSync, readdirSync } from "node:fs";
const base = "00000000-0000-4000-8000-00000000000";
export async function database() {
  const db = new PGlite({ extensions: { vector } });
  await db.exec(`create role anon;create role authenticated;create role service_role;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
grant usage on schema storage to authenticated;
grant insert,select on storage.objects to authenticated;
create schema auth;
grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key,raw_user_meta_data jsonb,email text);
create function auth.uid() returns uuid stable language sql as $$select nullif(current_setting('demo.uid',true),'')::uuid$$;
create function auth.jwt() returns jsonb stable language sql as $$select jsonb_build_object('aal',current_setting('demo.aal',true))$$;`);
  const dir = "supabase/migrations/";
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith(".sql")) continue;
    await db.exec(readFileSync(dir + file, "utf8"));
  }
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.exec(`insert into auth.users select ('${base}'||n)::uuid,jsonb_build_object('name',(array['Isha Jain','Dev Patel','Rohan Mehta','Maya Sen'])[n]),'demo'||n||'@example.invalid' from generate_series(1,4) n;
update app.user_roles set role='teacher' where id='${base}3';
update app.user_roles set role='admin' where id='${base}4';
insert into app.course_instructors(course,id) values('c0','${base}3');
with purchase as (insert into app.orders(student,amount,status) values('${base}2',2499,'paid') returning id)
insert into app.enrolments(student,course,order_id) select '${base}2','c0',id from purchase;
insert into app.order_items(order_id,product,title,amount,courses) select order_id,course,'Full Stack Web Development',2499,array[course] from app.enrolments;
insert into app.lesson_progress(id,lesson,done) values('${base}2','l0a',true);`);
  const call = async (
    actor: string | null,
    action: string,
    p: object = {},
    aal = "aal2",
  ) =>
    db.transaction(async (tx) => {
      const id = actor && /^[1234]$/.test(actor) ? base + actor : "";
      await tx.query(
        "select set_config('demo.uid',$1,true),set_config('demo.aal',$2,true)",
        [id, aal],
      );
      await tx.exec("set local role " + (id ? "authenticated" : "anon"));
      return (
        await tx.query<{ data: unknown }>(
          "select public.lms($1,$2::jsonb) data",
          [action, JSON.stringify(p)],
        )
      ).rows[0].data;
    });
  return { db, call };
}
