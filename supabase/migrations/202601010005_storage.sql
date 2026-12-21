insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('learning','learning',false,10485760,array['application/pdf','image/png','image/jpeg']);
create function public.can_read_learning(object_name text) returns boolean stable language sql security definer set search_path=app,pg_temp as $$
 select auth.uid() is not null and (split_part(object_name,'/',1)=auth.uid()::text
 or exists(select from submissions s join assignments a on s.assignment=a.id where s.file=object_name and edit(a.course))
 or exists(select from lesson_resources where path=object_name and unlocked(lesson)))
$$;
create policy "Private uploads" on storage.objects for insert to authenticated with check (bucket_id='learning' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Authorised downloads" on storage.objects for select to authenticated using (bucket_id='learning' and public.can_read_learning(name));
