-- Run after schema.sql + seed.sql + migrations/20260724_ecommerce.sql
-- Two starter posts so /blog and /blog/[slug] have real content to render.

insert into blog_posts (
  slug, title, excerpt, content, author_name, category, tags, reading_time, published_at, seo_title, seo_description
)
select
  'how-to-care-for-your-crochet-toys',
  'How to Care for Your Crochet Toys',
  'A soft crochet toy can last for years with the right care. Here''s how to keep it looking new.',
  E'Handmade crochet toys are more durable than they look, but a little care goes a long way.\n\n## Washing\n\nHand-wash in cold water with a mild detergent. Avoid the washing machine — the agitation can pull at stitches and loosen embroidered eyes and noses over time.\n\n## Drying\n\nLay the toy flat on a towel, away from direct sunlight. Reshape gently while damp so ears and limbs dry in their natural position.\n\n### Spot Cleaning\n\nFor small marks, a damp cloth with a touch of soap usually does the job without a full wash.\n\n## Storage\n\nKeep toys somewhere dry and out of direct sun, which can fade the yarn over months. A cotton bag breathes better than a sealed plastic one.\n\n## When to Retire a Toy\n\nIf stitching starts to come loose around the seams, a quick hand-stitch repair extends its life by years — reach out to us and we can usually tell you exactly how over WhatsApp.',
  'Radha Rani',
  'care',
  array['toys', 'care-guide'],
  4,
  now(),
  'How to Care for Your Crochet Toys | Karigari by Radha Rani',
  'A practical guide to washing, drying and storing handmade crochet toys so they last for years.'
where not exists (select 1 from blog_posts where slug = 'how-to-care-for-your-crochet-toys');

insert into blog_posts (
  slug, title, excerpt, content, author_name, category, tags, reading_time, published_at, seo_title, seo_description
)
select
  'choosing-a-laddu-gopal-poshak-by-season',
  'Choosing a Laddu Gopal Poshak by Season',
  'Different seasons call for different fabrics and colours — here''s how to choose the right poshak through the year.',
  E'A Laddu Gopal poshak isn''t just decoration — the fabric and colour traditionally shift with the season.\n\n## Summer (March–June)\n\nLight cottons and pastel shades keep the idol "cool" in devotional tradition. Yellow and white are especially common.\n\n## Monsoon (July–September)\n\nThis is when Janmashtami falls, so richer fabrics come out — silk and zari-work poshaks in blues, peacock greens and golds.\n\n### Sizing\n\nPoshaks are sized to the idol''s height, not a standard garment size — if you''re not sure which of our five sizes fits, send us a photo with a measuring tape next to the idol on WhatsApp and we''ll confirm before stitching.\n\n## Winter (October–February)\n\nWarmer, heavier silks and deep jewel tones — maroon, deep green, royal blue — are traditional through the winter months and Diwali season.\n\n## A Note on Custom Colours\n\nIf you have a specific colour in mind for a family tradition or a particular festival, our custom order form takes special requests — most poshaks are ready in 7–10 days.',
  'Radha Rani',
  'devotional',
  array['laddu-gopal', 'festival', 'poshak'],
  5,
  now(),
  'Choosing a Laddu Gopal Poshak by Season | Karigari by Radha Rani',
  'A guide to seasonal fabrics and colours for Laddu Gopal poshaks, from summer cottons to winter silks.'
where not exists (select 1 from blog_posts where slug = 'choosing-a-laddu-gopal-poshak-by-season');
