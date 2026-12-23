-- Run in Supabase SQL Editor. Replace YOUR_ADMIN_USER_ID with your Auth user's UUID.
create table if not exists public.calendar_content(id integer primary key check(id=1),content jsonb not null);
alter table public.calendar_content enable row level security;
drop policy if exists "Public can read calendar" on public.calendar_content;
create policy "Public can read calendar" on public.calendar_content for select using(true);
drop policy if exists "Only owner can edit calendar" on public.calendar_content;
create policy "Only owner can edit calendar" on public.calendar_content for all using(auth.uid()='YOUR_ADMIN_USER_ID'::uuid) with check(auth.uid()='YOUR_ADMIN_USER_ID'::uuid);
insert into public.calendar_content(id,content) values(1,'{"days":[]}'::jsonb) on conflict(id) do nothing;
-- Create a PUBLIC Storage bucket named diary-media in Supabase before running these policies.
drop policy if exists "Public can view diary media" on storage.objects;
create policy "Public can view diary media" on storage.objects for select using(bucket_id='diary-media');
drop policy if exists "Owner can upload diary media" on storage.objects;
create policy "Owner can upload diary media" on storage.objects for insert with check(bucket_id='diary-media' and auth.uid()='YOUR_ADMIN_USER_ID'::uuid);
drop policy if exists "Owner can update diary media" on storage.objects;
create policy "Owner can update diary media" on storage.objects for update using(bucket_id='diary-media' and auth.uid()='YOUR_ADMIN_USER_ID'::uuid) with check(bucket_id='diary-media' and auth.uid()='YOUR_ADMIN_USER_ID'::uuid);
drop policy if exists "Owner can delete diary media" on storage.objects;
create policy "Owner can delete diary media" on storage.objects for delete using(bucket_id='diary-media' and auth.uid()='YOUR_ADMIN_USER_ID'::uuid);