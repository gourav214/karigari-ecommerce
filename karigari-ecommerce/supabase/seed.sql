-- Run after schema.sql to populate starter categories + products.
-- Safe to re-run: uses ON CONFLICT to avoid duplicates.

insert into categories (slug, name, description, emoji, sort_order) values
  ('woolen-toys', 'Woolen Toys', 'Baby sets, soft toys, crochet animals and amigurumi.', '🧸', 1),
  ('god-idol-dresses', 'God Idol Dresses', 'Laddu Gopal, Radha Krishna, mukut and jewelry.', '👑', 2),
  ('thali-designs', 'Thali Designs', 'Pooja thali, Karwa Chauth thali, wedding thali sets.', '🪔', 3),
  ('festival-collection', 'Festival Collection', 'Diwali, Janmashtami, Rakhi and Christmas décor.', '🎉', 4),
  ('home-decor', 'Home Décor', 'Crochet flowers, wall hangings, table décor.', '🌸', 5),
  ('accessories', 'Crochet Accessories', 'Headbands, hair ties, tote bags and slings.', '🎀', 6)
on conflict (slug) do nothing;

insert into products (slug, name, category_id, description, pricing_model, price, images, is_featured, is_bestseller, is_new, tags)
select
  'honeybear-crochet-teddy',
  'Honeybear Crochet Teddy',
  (select id from categories where slug = 'woolen-toys'),
  'A soft, skin-safe crochet teddy bear made with hypoallergenic acrylic yarn — a gentle first toy for a newborn or a return-gift favourite.',
  'fixed', 899, '{}', true, true, false, array['baby-gift','soft-toy']
where not exists (select 1 from products where slug = 'honeybear-crochet-teddy');

insert into products (slug, name, category_id, description, pricing_model, price, images, is_featured, is_customizable, tags)
select
  'laddu-gopal-silk-poshak',
  'Laddu Gopal Silk Poshak (Size 0-5)',
  (select id from categories where slug = 'god-idol-dresses'),
  'A hand-stitched silk poshak for Laddu Gopal, available in five idol sizes, with zari trim and matching mukut on request.',
  'made_to_order', null, '{}', true, true, array['devotional','festival']
where not exists (select 1 from products where slug = 'laddu-gopal-silk-poshak');

insert into products (slug, name, category_id, description, pricing_model, price, images, is_featured, tags)
select
  'royal-pooja-thali-set',
  'Royal Pooja Thali Set',
  (select id from categories where slug = 'thali-designs'),
  'A complete hand-embroidered pooja thali set with matching bowls, diya holder and cloth cover.',
  'fixed', 1899, '{}', true, array['pooja','gifting']
where not exists (select 1 from products where slug = 'royal-pooja-thali-set');

insert into products (slug, name, category_id, description, pricing_model, price, images, is_new, tags)
select
  'hand-looped-cotton-tote-bag',
  'Hand-Looped Cotton Tote Bag',
  (select id from categories where slug = 'accessories'),
  'A sturdy, hand-looped cotton tote bag for everyday use — machine-washable and available in five colourways.',
  'fixed', 1099, '{}', true, array['bag','daily-wear']
where not exists (select 1 from products where slug = 'hand-looped-cotton-tote-bag');
