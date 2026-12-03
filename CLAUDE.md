# Burgerash

Street-food burger ordering app (Bucharest). Next.js App Router, TypeScript strict,
Tailwind v4, Zustand, Supabase (+Realtime), server-side Ebriza POS adapter. Hosted on Vercel.

## Architecture (do not change)
Dual layer: Supabase = live operational data + realtime for staff views.
`src/lib/ebriza.ts` (server-side ONLY) bridges orders to the Ebriza POS.
Staff apps must keep working if Ebriza is slow or down.

## Structure
- src/app: page, layout, globals.css, kitchen/ dispatch/ rider/ admin/, api/orders/route.ts
- src/components: StoreFront, CartDrawer (+ cart/), BurgerStamp
- src/lib: catalog.ts, pricing.ts (server-side order pricing), supabase.ts, ebriza.ts
- src/store/cartStore.ts - src/types/{database,ebriza}.ts - supabase/schema.sql (repo root)

## Hard rules
- Brand tokens are fixed: #790D20 wine, #F5E6CC sand, #332420 charcoal.
- Product sticker accents (globals.css `--color-sticker-*`, each used ONLY on that product's sticker):
  classic #0B391C, hot-boy #B50711, double #6D050A, crispy #063640, hot-honey #650329,
  crispy-bacon #EE9E23 (wine text). Drink stickers (same rule): cola #E61A27, fanta #F58220,
  sprite #008B47, water #2E7DBA. These + the 3 brand tokens are the ONLY allowed colors.
  Exception: Glovo #FFC244 and Wolt #009DE0, ONLY on the two partner-app buttons (PartnerApps.tsx).
  Exception: the official ANPC SAL/SOL banner images (legally required) keep their own colours, ONLY in the footer.
- Fonts: Eatvetica for display/headings (designer's written permission), Nunito for body and all digits,
  Roboto Mono for small accents. No other fonts. Eatvetica has no Romanian diacritics: keep stripDiacritics
  on display text and digits in Nunito (`<Display>`).
- Product cards and the customize modal show the real product photo (public/images/menu, Dec 2026 shoot, set as
  `image_url` in catalog.ts) with the product's SVG sticker (BurgerStamp.tsx) on its corner. Products without a photo
  show the sticker alone. Stickers alone stay in the hero tiles and the 404 page.
- Marketing photos (public/images/marketing, sources in docs/brand/PHOTO-*.jpg) are allowed in mood sections only
  (hero, photo strip, about, location, Instagram strip), never on product cards or as menu data. Rules: docs/PHOTOS.md.
- Product names follow the stickers, in Romanian, everywhere (catalog, cards, cart, stickers):
  CLASIC, HOT BOY, DOUBLE, CRISPY, HOT HONEY, CRISPY BACON. Fries, Chips, Nuggets, Sauces and drinks
  (Coca-Cola, Fanta, Sprite, Water) keep their names. The physical menu board is the source of truth
  for names, weights, prices and descriptions.
- No /events page.
- Order numbers: BRG-XXXX. Free delivery over 120 RON.
- Secrets only in env vars (see .env.example). NEVER commit keys. The repo is PRIVATE now, but treat every secret rule as unchanged.
- Ebriza credentials are server-side only (no NEXT_PUBLIC_ prefix).
- Naming: PascalCase components, camelCase/kebab-case utilities.

## Where to look
- Design direction: docs/DESIGN.md (read before any UI work)
- Plan and status: docs/PLAN.md (do ONE task per session, update the checkboxes when done)
- Ebriza API facts: .claude/skills/ebriza-api/reference.md (source of truth, do not guess)
- Procedures: skills in .claude/skills/ (ebriza-api, staff-screen, pre-push-check)

## Working style
- Plan first for changes touching more than 2 files.
- Read only the files you need; do not scan the whole repo.
- Run `npm run build` and `npm run lint` before saying a task is done.
- Keep diffs small; one commit per task with a clear message.
- If something in the docs or schema is unclear, ask instead of inventing.

## Session hygiene (remind the user)
- At the end of every task, after commit + push, say: "Task done. Run /clear before the next task."
- Before starting a task, recommend a model in one line: Sonnet for normal building and fixes,
  Opus only for architecture, Ebriza integration design, security/RLS, or a bug Sonnet failed twice.
- If the conversation gets long or you start re-reading the same files, suggest /compact or /clear.
- If a task touches more than ~5 files, suggest splitting it.