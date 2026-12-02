-- Jalankan di Supabase: SQL Editor > New query.
-- Ganti SEMUA 'GANTI_UID_DEVELOPER' dengan User UID akun developermu (uuid) sebelum menjalankan.

create table if not exists public.songs (
  n bigint primary key,
  t text not null,
  a text not null,
  h integer not null default 0,
  dur double precision not null,
  lrc text not null default '',
  path text not null,
  ts bigint not null
);

alter table public.songs enable row level security;

create policy "songs_read" on public.songs
  for select to authenticated using (true);

create policy "songs_dev_write" on public.songs
  for all to authenticated
  using (auth.uid() = 'ba4aa60e-4d40-4efa-9516-f73ffb9a9d41'::uuid)
  with check (auth.uid() = 'ba4aa60e-4d40-4efa-9516-f73ffb9a9d41'::uuid);

alter publication supabase_realtime add table public.songs;

-- Bucket privat untuk file audio (maks 50 MB per file, hanya audio)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('songs', 'songs', false, 52428800, array['audio/*'])
on conflict (id) do nothing;

create policy "songs_files_read" on storage.objects
  for select to authenticated using (bucket_id = 'songs');

create policy "songs_files_dev_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'songs' and auth.uid() = 'ba4aa60e-4d40-4efa-9516-f73ffb9a9d41'::uuid);

create policy "songs_files_dev_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'songs' and auth.uid() = 'ba4aa60e-4d40-4efa-9516-f73ffb9a9d41'::uuid);
