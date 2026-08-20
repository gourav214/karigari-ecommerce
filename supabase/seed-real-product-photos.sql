-- Swaps the picsum.photos placeholders from seed-placeholder-images.sql for
-- real on-brand studio photography, now shipped in /public/images/seed/.
-- Run this AFTER seed.sql (seed-placeholder-images.sql becomes optional —
-- only needed for products that don't have a real photo yet).
--
-- These are root-relative paths served straight from the Next.js /public
-- folder, so they work with zero extra setup — no Supabase Storage bucket,
-- no next.config.js remotePatterns entry, nothing to configure. That also
-- makes this the seam for going further:
--
--   → Supabase Storage: upload the same files (via Admin → Media, or the
--     Storage tab in the Supabase dashboard) to a "product-images" bucket,
--     then update these rows to the returned public URL — something like
--     https://YOUR-PROJECT-REF.supabase.co/storage/v1/object/public/
--     product-images/product-teddy.jpg. next.config.js already allows
--     *.supabase.co/storage/v1/object/public/**, so no config change needed.
--   → Cloudinary (or any other CDN): same idea — upload the file, add its
--     hostname to next.config.js images.remotePatterns, then point these
--     rows at the returned URL.
--
-- Safe to re-run.

update products set images = array['/images/seed/product-teddy.jpg']
where slug = 'honeybear-crochet-teddy';

update products set images = array['/images/seed/product-poshak.jpg']
where slug = 'laddu-gopal-silk-poshak';

update products set images = array['/images/seed/product-thali.jpg']
where slug = 'royal-pooja-thali-set';

update products set images = array['/images/seed/product-tote.jpg']
where slug = 'hand-looped-cotton-tote-bag';

-- Four more studio photos ship in /public/images/seed/ without a matching
-- seed product yet — handy once you add real products in these categories:
--   product-doll.jpg      → festival-collection or woolen-toys
--   product-hanging.jpg   → home-decor
--   product-diya.jpg      → thali-designs / festival-collection
--   product-mukut.jpg     → god-idol-dresses (idol crown/jewelry)
