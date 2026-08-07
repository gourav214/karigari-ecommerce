-- Fixes a real bug found during production review: cart_items.variant was
-- nullable, but the (cart_id, product_id, variant) UNIQUE constraint
-- silently never caught duplicates for NULL variants (Postgres treats
-- every NULL as distinct). In practice this meant clicking "Add to Cart"
-- twice on the same no-variant product created two separate cart_item
-- rows instead of incrementing quantity.
--
-- Only run this if you already applied supabase/migrations/20260724_ecommerce.sql
-- before this fix existed. Fresh installs get the corrected column
-- directly from that file and can skip this one — it's a no-op if variant
-- is already NOT NULL.

update cart_items set variant = '{}'::jsonb where variant is null;

alter table cart_items
  alter column variant set default '{}'::jsonb,
  alter column variant set not null;
