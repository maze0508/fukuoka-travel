-- Optional cleanup for a Supabase project where the previous photo-enabled
-- starter schema was already executed. This removes photo policies and drops
-- the now-unused bucket only if it is empty. It does not delete stored images.
drop policy if exists "group members upload travel photos" on storage.objects;
drop policy if exists "public can view travel photos" on storage.objects;
drop policy if exists "members can delete own photos" on storage.objects;
delete from storage.buckets b
where b.id = 'travel-photos'
  and not exists (select 1 from storage.objects o where o.bucket_id = b.id);
