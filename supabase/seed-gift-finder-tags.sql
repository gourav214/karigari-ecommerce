-- Adds Gift Finder tags (occ-/rec-/fest- prefixed) to the starter products
-- from seed.sql. Run this after seed.sql. Safe to re-run.
--
-- When you add new products later, tag them the same way (via the Supabase
-- Table Editor, editing the `tags` array column) so they show up in
-- /gift-finder results — see README section 8.

update products
set tags = array(select distinct unnest(tags || array['occ-baby-shower', 'rec-kids']))
where slug = 'honeybear-crochet-teddy';

update products
set tags = array(select distinct unnest(tags || array['occ-festival', 'rec-temple', 'fest-janmashtami']))
where slug = 'laddu-gopal-silk-poshak';

update products
set tags = array(select distinct unnest(tags || array['occ-wedding', 'rec-home', 'fest-diwali']))
where slug = 'royal-pooja-thali-set';

update products
set tags = array(select distinct unnest(tags || array['occ-everyday', 'rec-her']))
where slug = 'hand-looped-cotton-tote-bag';
