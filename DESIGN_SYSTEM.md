# Karigari by Radha Rani — Design System

Single source of truth for visual tokens and component rules. `tailwind.config.ts` is the actual
implementation; this file explains the *reasoning*, so a future change can check "does this fit
the system" rather than guessing.

## Color — peacock teal confirmed as permanent; usage rules matter more than the hex values

The palette itself isn't changing again. What changed this round is **how much of the UI teal is
allowed to occupy** — the core critique that led here was that teal was being used as a large
background block everywhere (hero, cards, placeholders), competing with itself for attention
instead of marking the 1–2 things per screen that should stand out.

**The rule going forward:**
| Role | Color | Allowed usage |
|---|---|---|
| Background | `bg-50 #FDFBF7` | ~80% of surface area. Large, clean, breathing room. |
| Cards | `surface #F4F1EA` | ~15%. Warm, not pure white. |
| Primary teal | `primary DEFAULT #004B49` | ~4%. **Only**: primary buttons, active nav/links, important icons. Never a large background block. |
| Primary tint | `primary-50 #F2FBFB` | Trust/branding sections only (newsletter, about, artisan story) — replaces plain white with something that reads as "on-brand" without reading as "teal page." Also now used for image-placeholder gradients, replacing the previous saturated `primary-light` version. |
| Gold | `secondary DEFAULT #C9A227` | ~1%. Star ratings, premium/handmade badges, fine dividers. Never a large block, never a solid button (this was the actual root cause of an earlier "doesn't fit" complaint — the WhatsApp button used gold as a solid fill; fixed by using WhatsApp's own green there instead). |
| Vermillion accent | `accent DEFAULT #D33B36` | Badges, cart count, sale/limited-stock — attention markers only, never decorative. |

**New this round:** 50/100 tints added for all three brand colors (`primary-50/100`,
`secondary-50/100`, `accent-50/100`) and an expanded neutral scale for ink
(`ink-500` through `ink-950`) — all additive, nothing that existed before was removed or
renamed, so no component broke from this change (verified: full `tsc`/`lint`/`next build` pass
after applying it).

## Typography

| Role | Font | Size (mobile → desktop) | Weight |
|---|---|---|---|
| H1 | Cormorant Garamond | 2rem → 3rem | 700 |
| H2 | Cormorant Garamond | 1.5rem → 2.25rem | 700 |
| H3 | Cormorant Garamond | 1.25rem → 1.5rem | 600 |
| Body | Inter | 1rem | 400 |
| Small/meta | Inter | 0.8125rem | 400–500 |
| Price/numbers | Space Grotesk | 1rem–1.25rem | 600 |
| Accent/quote | Playfair Display | 1.125rem | 400 italic |

Not yet converted into named Tailwind utility classes (`text-heading-lg` etc.) — still applied as
raw Tailwind sizes per component. Worth doing if/when a component library abstraction is built;
not worth the churn for a single-owner site at this size yet.

## Spacing

| Token | Value | Use |
|---|---|---|
| Section padding | `py-12 md:py-20` | Every page section |
| Card padding | `p-5` | Product/content cards |
| Grid gap | `gap-4 sm:gap-6` | Product grids |

## Motion

| Token | Value | Use |
|---|---|---|
| Fast | 150ms ease-out | Button press, small state toggles |
| Standard | 200ms ease-in-out | Card hover (lift + border + shadow), drawer toggle |
| Slow | 300ms ease-out | Image zoom (105%), alternate-image crossfade |

All hover/scale effects respect `prefers-reduced-motion` globally (see `globals.css`) — this was
already true before this round and didn't need to change.

## Product card contract (Sprint 1 of the UI refresh, done this round)

- **Image:** fixed `aspect-[3/4]`, 105% zoom on hover (300ms), alternate photo crossfades in if a
  second image exists, placeholder icon shown honestly when no photo exists yet.
- **Badge:** exactly one, by priority — Bestseller → Limited Edition (seasonal category) → New →
  Custom Order. Deliberately not all four/five badge types at once; a card with four competing
  badges is the same "everything shouting" problem the color review flagged, just moved to badges
  instead of color.
- **Hover:** 200ms lift (`-translate-y-1`), border tints toward primary, shadow deepens — all at
  once, one motion token, not independently tuned per property.
- **Actions:** wishlist (top-right, always), a 48px quick-add icon (bottom-right — bag icon for
  fixed-price items, WhatsApp icon for made-to-order), a full-width labeled button below (never
  icon-only as the *only* way to act — accessibility).
- **Meta:** category label → title → rating (if any reviews exist) → handmade/delivery line →
  material spec (desktop only) → price → action button. This ordering is the "clear hierarchy"
  the review asked for — category and rating both come before price, since trust signals
  precede the number for a handmade-premium position.

## Not yet done (next sprints, in the order agreed)

1. ~~**Product page** — full flow redesign~~ **Done this round** (Gallery → Title → Rating →
   Price → Availability → Quantity/Add to Cart → WhatsApp → Trust Badges → Accordion →
   Reviews → Related Products).
2. ~~**Header/navigation** — sticky behavior, integrated search, mobile drawer polish~~
   **Done this round** — toggleable desktop search, always-visible mobile drawer search.
3. **Hero** — stays lean (one strong image, value prop, two CTAs, three trust points) — not
   built yet, current hero still uses the peacock motif from an earlier round.
4. **Component states** — buttons/inputs/cards Default/Hover/Focus/Active/Disabled/Loading
   states now documented (see Component States section below); disabled-state *visual* styling
   for buttons/inputs is a disclosed remaining gap, not yet built.

---

## Semantic tokens

Brand tokens (`primary`/`secondary`/`accent`) answer "what color is the brand." Semantic tokens
answer "what does this state mean" — without them, every developer picks colors ad hoc
(`text-green-600` here, `bg-red-50` there), and the palette drifts. These map to **existing**
tokens already in `tailwind.config.ts` — nothing new was added, this just names the mapping so
it's a rule instead of a guess:

| Semantic | Maps to | Use |
|---|---|---|
| Success | `success #5D8A5E` | Toasts, form confirmations |
| Warning | `warning #D4A44A` | Low-stock notices (not yet built) |
| Danger/Error | `error #B34A4A` | Form validation errors, failed states |
| Info | `primary` | Neutral informational callouts — reuses brand teal rather than adding a 4th brand-adjacent hue |
| Focus ring | `primary-dark`, 2px | Already applied via `focus-visible:outline` on `.btn`; extend to all interactive elements, not just buttons |
| Disabled | `opacity-60` + `cursor-not-allowed` on the existing color, not a separate gray token | Matches current button/input disabled treatment |
| Overlay | `black/30` | Cart drawer backdrop (already the actual value in use) |
| Inverse text | `white` on `primary`/`accent`/`#25D366` fills | Already the rule everywhere buttons use brand-color backgrounds |

## Elevation

| Level | Shadow token | Use |
|---|---|---|
| 0 | none | Page background |
| 1 | `shadow-sm` | Cards at rest |
| 2 | `shadow-md` | Card hover, dropdowns |
| 3 | `shadow-lg` | Modals, cart drawer |
| 4 | `shadow-xl` | Hero visual only |

This was implicit before (shadows existed as tokens, but nothing said *when* to use which). Now
it's a rule: one level up on hover, never jump two levels at once.

## Borders

Checked actual usage before writing this — **`border` (1px) is the only width used anywhere in
the codebase except one case.**

| Use | Width | Color |
|---|---|---|
| Card/section border | 1px (`border`) | `border-border` |
| Divider | 1px (`border-t`) | `border-border` |
| Input | 1px, 2px on focus | `border-border` → `border-primary` |
| Selected state (gallery thumbnail) | 2px (`border-2`) | `border-primary` — the one legitimate `border-2` usage found in the codebase |
| Focus ring | 2px outline (not a border) | `outline-primary-dark`, via `.btn`'s `focus-visible:outline` |

## Radius — usage rules for the existing scale

Checked actual usage: `rounded-sm` (33 uses), `rounded-md` (31), `rounded-full` (26),
`rounded-lg` (8), `rounded-xl` (1, hero only). Already fairly consistent; formalizing what's
already true rather than changing anything:

| Radius | Use |
|---|---|
| `xs` (4px) | Not currently used — reserved for tags/chips if added later |
| `sm` (8px) | Inputs, buttons, small chips |
| `md` (12px) | Cards (product cards, blog cards, form cards) — the most common radius in the app |
| `lg` (16px) | Larger content blocks (product gallery image, about-page portrait box) |
| `xl` (24px) | Hero-scale visuals only — used exactly once, deliberately rare |
| `full` | Pills, badges, circular icon buttons, avatar-shaped elements |

## Icon system — target scale (existing usage is NOT yet consistent, disclosed rather than hidden)

**Honest finding, not glossed over:** checked every `size={}` prop in the codebase before writing
this. Current usage spans 7 different values (12/14/16/18/20/26/28px) with no consistent rule —
exactly the drift this section exists to prevent. Fixing every existing icon retroactively wasn't
done this round (it's ~15 files of purely mechanical, low-risk-but-nonzero-effort changes, better
batched as its own cleanup pass than mixed into the feature work below). What *is* fixed: the
target scale is now a documented rule, and new components built from here on follow it.

| Size | Use |
|---|---|
| 16 | Inline icons next to text (badges, meta rows, breadcrumb separators) |
| 20 | Standard interactive icons (nav icons, action buttons) |
| 24 | Section/feature icons (e.g. homepage "Why Karigari" icons) |
| 32 | Rare, hero-adjacent emphasis only |

Library: `lucide-react`, default `strokeWidth` (2) unless a component specifically needs a
lighter touch (the "coming soon" image placeholder uses 1.5 deliberately, for a softer,
less-alarming look on an empty state — kept as the one intentional exception, not an
inconsistency).

## Layout grid

| Token | Value |
|---|---|
| Container max-width | 1280px (`max-w-container`) |
| Section horizontal padding | `px-6` (mobile), same at all breakpoints — the container width does the constraining, not extra padding |
| Product grid | `grid-cols-2` → `md:grid-cols-4` (no intermediate tier, per the Sprint 1 card-layout brief) |
| Breakpoints | Tailwind defaults: `sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280 — no custom breakpoints defined, deliberately, to avoid a second scale to maintain |
| Reading width (long-form text — blog, about) | `max-w-3xl` |
| Content width (forms, focused single-column) | `max-w-md` to `max-w-lg` depending on form length |

## Component states

| Component | Default | Hover | Focus | Active | Disabled | Loading |
|---|---|---|---|---|---|---|
| `.btn-primary` | `bg-primary` | `bg-primary-dark`, `scale-1.02` | `outline-2 outline-primary-dark` | native `:active` (browser default) | `opacity-60`, cursor disabled, hover scale suppressed (`.btn` now handles this for every button variant) | text swaps to "…ing" (e.g. "Adding…") rather than a spinner, used consistently in Add to Cart/Checkout/Reviews |
| `.btn-outline` | `border-border` | `border-primary-dark`, `text-primary-dark` | same outline as primary | native | same `.btn` disabled treatment | n/a |
| `.input` (new: consolidated 21 previously-duplicated raw classNames across 7 files into one class) | `border-border` | n/a | `border-primary`, `outline-primary/40` | n/a | `opacity-60`, cursor disabled | n/a |
| `.input-error` | `border-error` | n/a | `outline-error/40` | n/a | inherits `.input`'s disabled state | n/a |
| Product card | `shadow-sm` | lift + border-tint + `shadow-md` (Sprint 1) | n/a (not directly focusable, its children are) | n/a | Out-of-stock products are filtered out of grids entirely rather than shown disabled — a design decision, not a gap: an out-of-stock card with a disabled button would still invite a click; simply not showing it is clearer |

**Previously disclosed gap, now closed:** no explicit `disabled:` Tailwind variant existed on
buttons or inputs — fixed by adding `disabled:pointer-events-none disabled:opacity-60
disabled:hover:scale-100` to the shared `.btn` class and a matching disabled state to the new
`.input` class, rather than styling each disabled button/input individually.

**Remaining, smaller gap:** the compact search/sort inputs in the header, blog search, and
products search intentionally use a shorter padding (`py-2`/`py-2.5`) than the full-form `.input`
class (`py-3`) — this is a deliberate size difference for tight header/inline contexts, not
inconsistency, but there's no formal `.input-sm` class documenting it as a rule yet.

## Accessibility rules

- Minimum touch target: 44×44px (icon buttons), 48px height (text buttons via `.btn`) — already
  enforced after the Phase-1-review tap-target fixes
- Visible keyboard focus on every interactive element — verified via `focus-visible:outline` on
  `.btn`; **not yet verified on raw `<button>`/`<a>` elements that don't use the `.btn` class**
  (icon-only buttons like wishlist/quantity steppers) — flagged as a gap, not fixed this round
- Minimum contrast: 4.5:1 for text, 3:1 for UI components — every color decision across every
  round in this project was checked against this before shipping (see `PROJECT_SUMMARY.md`'s
  color-iteration history for the specific numbers)
- Icon-only buttons require `aria-label` — already the rule followed throughout (wishlist,
  quantity steppers, close buttons all have it); stating it here makes it a checked rule for new
  components, not an accident of care
- Loading states stay accessible: button loading states are always text changes ("Adding…"), not
  a spinner-only state that a screen reader can't announce

## Responsive rules

- Mobile-first by default — every component starts unstyled-for-mobile and adds breakpoint
  prefixes, never the reverse
- Navigation collapses to a full-screen drawer below `lg` (1024px)
- Typography does not have a separate mobile/desktop type scale beyond what's already in the
  Typography section above (H1/H2/H3 sizes already respond via `clamp()`-equivalent Tailwind
  responsive classes)
- Images always carry a `sizes` attribute matching their actual rendered breakpoint width —
  already enforced (verified during the production audit rounds)

## Photography & illustration guidelines

Written now so future photography has a target, even though no real photography exists yet
(current images are Lorem Picsum placeholders, disclosed in `PROJECT_SUMMARY.md`):

- Warm, natural lighting — no harsh studio flash; the brand voice is "kitchen table," not
  "catalog studio"
- Neutral, uncluttered backgrounds (the existing soft cream/linen surfaces work as a backdrop
  color if shooting against fabric or paper)
- At least one close-up craftsmanship shot per product (stitching detail, texture) — this is
  what differentiates "handmade" from a generic product photo
- Consistent aspect ratio: `3:4` for all product listing photos (matches the Sprint 1 card spec)
- Illustration/decorative motifs (like `PeacockMotif`): minimal, geometric, never cartoonish —
  used only where they reinforce the brand's actual cultural reference points (peacock/Krishna
  iconography), not as generic decoration

## Content & tone guidelines

- Product titles: material/technique + product name (e.g. "Hand-Looped Cotton Tote Bag"), not
  generic names
- CTAs: verb-first, specific ("Add to Cart," "Start a Custom Order"), never vague ("Click Here,"
  "Learn More")
- Badge naming: title case, 1–2 words max ("Bestseller," "Limited Edition," "Custom Order")
- Tone: warm, first-person-plural ("we," "our workshop"), never corporate ("management," "team")
  — established in the About page copy and the WhatsApp message templates; extend this tone to
  any new copy
- Error messages: state what went wrong and what to do next, never just "Error" — every form in
  the app already follows this (e.g. "Please select a star rating" rather than "Invalid input")
- Empty states: always pair the empty message with a next action (see `EmptyState.tsx`) — never
  a dead end
