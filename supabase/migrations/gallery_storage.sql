-- Gallery: one public Storage bucket, one folder per album.
-- Folder names must match the slugs in src/lib/gallery.ts:
--   physical-conference/, virtual-conference/, worship-session/, hangout/
-- Photos (jpg/png/webp/avif) and videos (mp4/mov/webm) are picked up
-- automatically and sorted by file name. A file named cover.* is the album cover.

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;
