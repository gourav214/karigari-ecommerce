-- Adds placeholder images to the starter products from seed.sql, so the
-- product gallery (thumbnail strip + swap) has something real to show.
-- Uses picsum.photos with a fixed seed per image, so URLs are stable across
-- reloads/rebuilds (not randomized on every request).
--
-- Run after seed.sql. Safe to re-run.
--
-- NOTE: real on-brand studio photography now ships in /public/images/seed/
-- — run supabase/seed-real-product-photos.sql instead of this one for the
-- 4 products it covers. This file is still useful for any *other* seed
-- product that doesn't have a real photo yet.

update products
set images = array[
  'https://picsum.photos/seed/karigari-teddy-1/800/800',
  'https://picsum.photos/seed/karigari-teddy-2/800/800',
  'https://picsum.photos/seed/karigari-teddy-3/800/800'
]
where slug = 'honeybear-crochet-teddy';

update products
set images = array[
  'https://picsum.photos/seed/karigari-poshak-1/800/800',
  'https://picsum.photos/seed/karigari-poshak-2/800/800'
]
where slug = 'laddu-gopal-silk-poshak';

update products
set images = array[
  'https://picsum.photos/seed/karigari-thali-1/800/800',
  'https://picsum.photos/seed/karigari-thali-2/800/800',
  'https://picsum.photos/seed/karigari-thali-3/800/800'
]
where slug = 'royal-pooja-thali-set';

update products
set images = array[
  'https://picsum.photos/seed/karigari-tote-1/800/800',
  'https://picsum.photos/seed/karigari-tote-2/800/800'
]
where slug = 'hand-looped-cotton-tote-bag';
