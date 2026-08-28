# Karigari by Radha Rani — E-commerce Website

Mobile-first Next.js storefront with a live Supabase database and Vercel hosting.
Products, categories, custom-order inquiries, contact messages and newsletter
signups are all read from / written to Supabase — nothing is hardcoded.

## 0. Something not working? Start here.

Visit **`/api/health`** in your browser (e.g. `http://localhost:3000/api/health`)
before troubleshooting anything else — especially if Add to Bag, the wishlist
heart, or checkout don't seem to do anything when clicked. It checks the three
things that most commonly cause exactly that symptom and tells you which one:

1. **Missing environment variables** — you haven't created `.env.local` yet, or
   it's missing a value. Fix: see §1 below, then **fully restart** `npm run dev`
   (env var changes don't take effect on a browser refresh alone).
2. **A required database table doesn't exist** — usually means one of the SQL
   files in §1 step 2 was never run against your actual Supabase project. The
   response tells you exactly which table and which file to run.
3. **Everything checks out** — if `/api/health` reports `"ok": true` and the
   feature still doesn't work, visit **`/api/health/live-test`** next. That
   endpoint actually performs a real Add to Bag and a real wishlist toggle
   against your live database (then cleans up after itself) and reports
   exactly which step, if any, fails. If it reports `"ok": true` too, the
   server side is proven working — the problem is on the client (most
   likely you're testing an older deployed copy than the one that fixed it,
   or a JS error is stopping the click before it ever reaches the network).
   At that point the browser console's exact error text (DevTools → F12 →
   Console, click the button, read what appears) is the only thing left
   that can pin it down further.

## 1. Set up Supabase (5–10 minutes)

1. Go to [supabase.com](https://supabase.com) → **New project** (free tier is enough to start).
2. Once it's created, open **SQL Editor** → run these files in order:
   1. `supabase/schema.sql`
   2. `supabase/seed.sql`
   3. `supabase/migrations/20260724_ecommerce.sql` (adds carts, orders, wishlists, blog_posts)
   4. `supabase/seed-blog.sql` (two starter blog posts, optional but recommended so `/blog` isn't empty)
   5. `supabase/seed-gift-finder-tags.sql` (tags the starter products so `/gift-finder` returns results)
   6. `supabase/seed-real-product-photos.sql` (points 4 of the starter products at the real studio
      photos already shipped in `public/images/seed/` — no Storage setup needed for these to show up)
3. Go to **Project Settings → API** and copy:
   - `Project URL` → this is `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → this is `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — never put it in
     a client component or commit it to git)
4. For any *other* product photos: go to **Storage** → create a **public** bucket named exactly
   `product-images`. Once that exists, the Admin → Products tab (see §3) can upload photos straight
   to it — no manual dashboard work needed after this one-time step. Also set `ADMIN_PASSWORD` in
   your `.env.local` / Vercel env vars, since that's what gates `/admin`.

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values, ADMIN_PASSWORD, and your WhatsApp number
npm run dev
```

Visit `http://localhost:3000`.

## 3. Add/edit products

Everything now happens in **Admin → Products** (`/admin`, gated by `ADMIN_PASSWORD`) — click
**New Product** to create one (name, category, pricing, delivery timeline), then click into it to
add photos, description, materials/colors/sizes/features, care instructions, and toggle
stock/featured/bestseller/new. No Supabase table editing needed for day-to-day catalog work
anymore. Pages revalidate every 60 minutes, so changes appear on the site within the hour either
way (refresh sooner by redeploying).

## 4. Deploy to Vercel (free tier)

1. Push this folder to a GitHub repo.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. In **Environment Variables**, add the same 4 values from your `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `NEXT_PUBLIC_WHATSAPP_NUMBER`) plus `NEXT_PUBLIC_SITE_URL` (your real domain, once you have one).
4. Deploy. Vercel gives you a `*.vercel.app` URL immediately; add your own domain under
   **Settings → Domains** whenever you buy one.

Every push to `main` auto-redeploys.

## 5. What's dynamic vs. what's still a placeholder

| Works live from Supabase | Still needs your input |
|---|---|
| Product catalog, categories, pricing | Real product photography |
| Custom-order inquiries → saved to `inquiries` table | A way to *view* those inquiries (see below) |
| Contact form → saved to `contact_messages` | Payments/checkout (not in this phase — WhatsApp is the order channel, per the original spec's Phase 1) |
| Newsletter signups → saved to `newsletter_subscribers` | Emailing that list (needs an email tool — see below) |

To **view submitted inquiries/messages**, use the Supabase Table Editor directly for now — it's
free and requires no extra setup. When volume grows, a simple password-protected `/admin` page
or a tool like Retool can read the same tables.

To **email your newsletter list**, export the `newsletter_subscribers` table as CSV and import it
into a tool like Brevo (free up to 300 emails/day) or Mailchimp — this codebase deliberately
doesn't send emails itself, since that needs its own provider and sender-domain setup.

## 6. SEO — what's already built in, and what to do next

**Already in the code:**
- Server-rendered pages (not client-only) so Google can read the content directly
- Unique `<title>`/meta description per product and category page, generated from real data
- `sitemap.xml` and `robots.txt` that auto-update as you add products (`app/sitemap.ts`)
- JSON-LD structured data: Organization (every page), Product (product pages), BreadcrumbList
- Semantic HTML, one `<h1>` per page, alt text slots, mobile-first responsive layout

**What to do once it's live** — in order of impact:
1. **Google Search Console** (free) — verify the domain, submit the sitemap URL. Do this the day
   you launch; nothing gets indexed faster by skipping it.
2. **Google Business Profile** (free) — set up as a home-based/online craft business. This alone
   is often the single biggest ranking lever for a small India-based shop, and it's a legitimate
   backlink + local-search signal.
3. **Write real product descriptions and a few blog posts** targeting the long-tail phrases from
   your spec (e.g. "custom Laddu Gopal dress with name", "return gifts for baby shower India") —
   this matters more for ranking than almost anything technical.

**On backlinks specifically:** nobody can honestly promise "#1 ranking" or truly free guaranteed
backlinks — sites that sell that are usually selling spammy links that can get a new site
penalized instead of ranked. What's genuinely worth doing, and free:
- List on the **handmade/artisan marketplaces already in your own market research** —
  Itokri, Okhai, Indiahandmade, Gaatha — these are real platforms that both sell your work *and*
  give you a legitimate backlink from an established domain.
- Instagram + Facebook **Shop** profiles linking to your site (traffic + a trust signal, if not a
  direct SEO backlink).
- Local business directories: JustDial, Sulekha, IndiaMART — free tiers exist and they're real
  citations, not link farms.
- Guest posts or interviews on craft/parenting/festival blogs relevant to your categories.

This is slower than any "instant #1" service claims to be, but it's the version that doesn't
risk getting the site penalized six months in.

## 7. Brand & Color System

**Revision history, briefly:** the first two color passes stayed inside the pink family from the
original brief and only adjusted the shade for contrast — technically correct, but that was never
going to address "this doesn't feel right" feedback, because the complaint was about the *hue*,
not the shade. This revision changes the hue family entirely.

**The new direction: peacock teal + gold + oxblood, not pink.** Reasoning, not just preference:
- This is **Karigari by Radha Rani** — a brand built around Radha-Krishna devotion, selling god
  idol dresses and pooja thalis alongside toys. The peacock feather (*mor pankh*) is the single
  most recognizable visual symbol of Krishna in Indian iconography. A peacock-teal primary color
  ties the brand identity directly to the product category in a way pink never did — pink read as
  generic "handmade craft store," teal reads as *this specific brand*.
- Gold stays. It already tested well in every previous pass and reads as "premium/devotional"
  independent of whatever the primary hue is — teal + gold is if anything a *more* traditional
  Indian premium pairing than pink + gold was.
- Oxblood/maroon replaces terracotta as the accent — another color with real weight in Indian
  bridal/festive contexts (compare: the marigold-orange accent was a reasonable guess at "festive,"
  oxblood is a more specific, more premium one).

| Role | Color | Where it's used | Contrast (verified) |
|---|---|---|---|
| **Primary** | `#0F5C5C` (peacock teal) | Main CTAs — Add to Cart, Place Order, form submits, links | 7.76:1 vs white, 7.64:1 as text on cream — both far past the 4.5:1 AA minimum |
| **Primary Light** | `#BFE0DD` (soft mint-teal) | Decorative backgrounds/gradients only — never text or buttons | N/A — decorative |
| **Secondary (Gold)** | `#C9A227` | WhatsApp button, devotional/premium accents | 5.22:1 with the dark ink text it's paired with — unchanged, still correct |
| **Accent** | `#C1272D` (vermillion/sindoor) | Bestseller/New badges, cart item-count badge | 5.84:1 vs white — past AA |
| **Ink / Ink Secondary** | `#333333` / `#666666` | Body text / secondary text | Unchanged — already passed |

All of it lives in one place — `tailwind.config.ts` — so a future hex change updates every button,
badge, and link across the whole site in one edit; nothing is hardcoded per-component.

**If you want to test this further:** swap `primary.DEFAULT` or `accent.DEFAULT` in
`tailwind.config.ts` and redeploy to compare — no other code changes needed. If teal *also* doesn't
land, the next thing worth trying before another hue guess is actual user research (five people,
two palette screenshots, "which feels more premium to you") rather than a fourth internal guess —
by this point that's a better use of a design decision than another round of me picking a color.

**Correction, one round later:** the oxblood/maroon accent above didn't work — feedback was that
it clashed with the new teal primary. The actual problem wasn't the red hue, it was that oxblood
is *desaturated* (low chroma, brownish) — next to a saturated jewel-tone teal, a dull red reads as
muddy rather than complementary. Swapped to a proper vermillion/sindoor red (`#C1272D`), which is
also the more traditionally correct choice: teal (peacock) + gold + vermillion is a recognized
Indian jewel-tone trio (wedding textiles, temple decor), whereas teal + gold + brownish-maroon
isn't really an established combination — it was an approximation that didn't hold up. Gold was
never the problem; teal + gold is the peacock feather's own natural coloring, which is why it kept
testing fine across every revision.

**Update — externally specified palette (supersedes the internal iterations above):** background,
primary, and accent colors were replaced per a specific brief rather than another internal guess:

| Token | Value | Note |
|---|---|---|
| Background | `#FDFBF7` (ivory) | As specified |
| Surface (cards) | `#F4F1EA` (soft linen) | As specified |
| Primary | `#004B49` (deep teal) | As specified — chosen over the brief's alternate "Peacock Blue" option since it's the more literally "peacock" hue, consistent with the existing brand motif |
| Accent | `#D33B36` | Brief specified `#D9534F` (vermillion), which measured 3.96:1 against white — fails WCAG AA's 4.5:1. Darkened by the minimum amount needed to clear it (4.72:1) rather than silently ignoring the failure or substituting a different hue than requested |
| Gold | `#C9A227` (unchanged) | Brief explicitly restricts it to star ratings / fine dividers, never a solid button background — already the case from the prior revision |

**Card layout, per the same brief:**
- Mobile: `grid-cols-2`, jumping straight to `md:grid-cols-4` on desktop (no intermediate 3-column tier)
- Uniform `aspect-[3/4]` image ratio on every card, regardless of the source photo's actual dimensions
- A 48×48px quick-add icon button (bag icon, or a WhatsApp icon for made-to-order items) fixed to the bottom-right corner of every card image — in addition to, not instead of, the full-width labeled "Add to Cart" button below, since icon-only controls are worse for accessibility/clarity on their own
- Desktop hover: image scales to 105%, a second product photo (if one exists) crossfades in as an "alternate view," and a "Quick View" label fades in at the bottom of the image
- Desktop-only: the first listed material (e.g., "100% Merino Wool") now shows on product cards from the `md:` breakpoint up, using the `materials` field that already existed in the schema but was previously only shown on the product detail page

One structural fix made while implementing this: the original card nested the wishlist button, quick-add button, and WhatsApp link all *inside* the product `<Link>`. HTML doesn't allow interactive elements (buttons, links) nested inside an `<a>` — restructured so the link only covers the image (absolutely positioned) while the buttons are siblings with a higher `z-index`, which also let me remove several `stopPropagation`/`preventDefault` workarounds that existed to paper over the original nesting.

## 8. Technical SEO — Complete Setup Checklist

Everything in this list is either already implemented in code (marked ✅) or is a one-time manual
step you do after deploying (marked ☐). Nothing here is optional if the goal is actually getting
indexed and ranked — skipping any ☐ step is the single most common reason a technically solid
site still doesn't show up in search.

**Already implemented:**
- ✅ `app/robots.ts` → serves `/robots.txt`, allows all crawlers, explicitly disallows `/api/`,
  `/admin`, `/cart`, `/checkout`, `/orders/`, `/wishlist` (transactional/private routes with
  nothing worth indexing), and points to the sitemap
- ✅ `app/sitemap.ts` → serves `/sitemap.xml`, auto-populated from live Supabase data (products,
  categories, blog posts) — you never hand-maintain this file
- ✅ Per-page `noindex` meta on cart/checkout/wishlist/admin/order-confirmation (`layout.tsx`
  files in those folders) — belt-and-suspenders alongside the robots.txt disallow rules above
- ✅ JSON-LD: `Organization` (every page), `Product` + `AggregateRating` (product pages),
  `BreadcrumbList` (products/blog), `FAQPage`, `BlogPosting`, `ItemList` (gift finder)
- ✅ Unique `<title>`/meta description generated from real data on every product/category/blog page
  (`lib/seo/metadata.ts`) — never a repeated template
- ✅ `metadataBase` + canonical URLs so Google doesn't split ranking signals between `http`/`https`
  or `www`/non-`www` variants of the same page
- ✅ Optional Search Console / Bing verification meta tags, wired to env vars (see below)

**Manual steps — do these in order, the week you launch:**

1. **Decide your canonical domain** (`www.karigaribyradharani.in` vs
   `karigaribyradharani.in`) and set `NEXT_PUBLIC_SITE_URL` in Vercel to match exactly. In Vercel
   → Settings → Domains, set the *other* variant to redirect to this one. Every metadata tag and
   the sitemap read from this one env var, so getting it right once fixes it everywhere.
2. **Google Search Console** ([search.google.com/search-console](https://search.google.com/search-console)):
   - Add your property (the "Domain" method needs a DNS TXT record from your registrar; the "URL
     prefix" method is faster and just needs the meta tag below)
   - Get your verification code, set it as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel, redeploy
   - Once verified, go to **Sitemaps** → submit `https://yourdomain.in/sitemap.xml`
   - Use **URL Inspection** → **Request Indexing** on your homepage and 2–3 key product pages to
     speed up the first crawl instead of waiting
3. **Bing Webmaster Tools** ([bing.com/webmasters](https://www.bing.com/webmasters)) — smaller
   volume than Google in most markets, but it's free, takes five minutes, and Bing also powers
   some of Yahoo's and DuckDuckGo's results. Same pattern: verify (set
   `NEXT_PUBLIC_BING_SITE_VERIFICATION`), submit the sitemap. Bing Webmaster Tools also has a
   one-click "import from Search Console" option that saves re-doing the verification.
4. **Validate structured data** — paste live product/blog URLs into Google's
   [Rich Results Test](https://search.google.com/test/rich-results). Fix anything it flags as an
   error (warnings are usually fine) before assuming the JSON-LD is working.
5. **Validate social previews** — Facebook's
   [Sharing Debugger](https://developers.facebook.com/tools/debug/) and
   [Twitter Card Validator](https://cards-dev.twitter.com/validator) both cache old previews, so
   test here even if Open Graph tags look right in the page source.
6. **Mobile-Friendly Test** — [search.google.com/test/mobile-friendly](https://search.google.com/test/mobile-friendly).
   Should pass automatically given the mobile-first build, but confirm rather than assume.
7. **PageSpeed Insights** — [pagespeed.web.dev](https://pagespeed.web.dev). This is the closest
   thing to the Lighthouse score the original spec asked for that's actually possible to run
   post-deploy (not something achievable from inside this build environment — see §9).

**Ongoing, not one-time:**
- Re-submit the sitemap in Search Console after any large batch of new products (it auto-updates,
  but nudging a re-crawl gets them indexed faster)
- Check Search Console's **Coverage** report monthly for crawl errors
- New blog posts get picked up automatically by the sitemap on their next `revalidate` window (up
  to 1 hour) — no manual step needed there

## 9. Polish (Phase 7) — what's done, what's genuinely still open

**Done:**
- Toast notifications (add to cart, order placed, review submitted) — a small in-house `ToastContext`, not a dependency, to keep the JS budget down
- Loading skeletons: product grids, cart items, admin tables — both as client-side loading states and as route-level `loading.tsx` files so Next.js can stream the page shell before Supabase data arrives
- A shared `EmptyState` component used consistently across cart, wishlist, product/blog listings, and admin tabs
- `ProductCard` wrapped in `React.memo` — it's rendered many times per grid

**Deliberately not done, with reasons:**
- **`react-virtual` for large product lists** — the spec mentions this "if needed." With a catalog in the tens or low hundreds of products, a virtualized list adds complexity without a measurable benefit; revisit only if the catalog grows past ~500 items on one page.
- **A context-selector library to avoid re-rendering every `ProductCard` when the wishlist changes** — right now, toggling one wishlist heart re-renders every `WishlistButton` on the page (React context doesn't sub-select by default). `React.memo` on `ProductCard` limits the damage, but a true fix would mean introducing something like `use-context-selector`. Not worth the dependency at this catalog size — worth revisiting if product grids grow very large or the UI starts to feel laggy on low-end phones.
- **Automated Lighthouse/axe runs** — this environment can't launch a browser to actually score the site (see §8 above for the post-deploy alternative). The structural pieces the spec's Lighthouth/axe checklist cares about (semantic HTML, heading hierarchy, alt text, focus states, `noindex` on transactional pages, image `sizes` attributes) are all in place from earlier phases, but the score itself is untested until you run PageSpeed Insights yourself.
- **A test suite** — the original spec called for Vitest/Playwright coverage; none was written across these seven phases. Worth a follow-up if this becomes a team project rather than a single-owner site.

## 10. Known Security Gaps (verified, not fixed — read before launch)

From a real debug/security pass — checked with actual code inspection, not assumed:

- ✅ **Checked and clean:** every `dangerouslySetInnerHTML` in the codebase only renders `JSON.stringify()` of a programmatically-built JSON-LD object — never raw user text. No injection risk there.
- ✅ **Checked and clean:** `sessionId` validation (`lib/utils/session.ts`) is intentionally checked in two places — it's the *only* validator for `GET` query params (which don't go through a Zod schema at all) and a defense-in-depth check on `POST` bodies. Looked redundant at a glance; isn't.
- ✅ **Fixed:** admin auth used to store the raw `ADMIN_PASSWORD` in `sessionStorage` and re-send it as a header on every `/api/admin/*` request — readable by any XSS on the page. It now exchanges the password once, at login, for a signed HttpOnly cookie (`lib/utils/adminSession.ts`); the password itself never touches JS-accessible storage after that.
- ⚠️ **Not fixed — genuinely open:** **no rate limiting on any API route.** Every `POST` endpoint (`/api/cart`, `/api/orders`, `/api/contact`, `/api/custom-orders`, `/api/newsletter`, `/api/reviews`, `/api/wishlist`) will accept unlimited requests from anyone. In practice this means someone could script thousands of fake orders, reviews, or newsletter signups, running up your Supabase usage and filling your admin dashboard with junk. I did not implement an in-memory rate limiter here because it wouldn't actually work — Vercel's serverless functions don't share memory between invocations, so an in-process counter resets constantly and gives false confidence. The real fix is [Vercel's built-in Firewall rate limiting](https://vercel.com/docs/security/vercel-firewall) (a few clicks, no code) or [Upstash Ratelimit](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview) (a few lines of code, needs a Redis instance). Do one of these before launch if the site gets any real traffic — it's the single most exploitable gap left in this codebase.

## 11. Project structure

```
app/                 Next.js App Router pages + API routes
components/          Shared UI (Navbar, Footer, ProductCard, WhatsAppButton)
lib/supabase/        Browser, server, and admin Supabase clients
lib/seo/             Metadata + JSON-LD schema generators
supabase/            schema.sql (run once) + seed.sql (starter data)
types/                Shared TypeScript interfaces
```
