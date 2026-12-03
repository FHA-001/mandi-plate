# Design pass 1 (Dec 2026)

Only presentation files changed. No change to payment, order, security, database, hosting or admin logic.

## What changed
- Hero: no scroll-parallax, no glass pill, no tilted stickers, smaller phone headline, shorter fade-in. Video slot kept (and stays off for reduced-motion visitors).
- Black strip under hero is now static facts (was a scrolling marquee).
- "How it works": plain numbered columns (was three shadowed cards with icons).
- Story and final order banner: calmer frames, no tilted captions, no heavy shadows.
- Dish cards: one layout (photo, name, short description, price, Add). Price moved out of the photo. "Popular" badge renamed "Featured". Logo shows quietly when a dish has no photo.
- Menu: category chips are filter buttons (aria-pressed) instead of tabs; result count, "Clear filters"; filtering no longer animates the whole grid. Mapping for plain-language category labels: src/config/content.ts > CATEGORY_HINTS (empty until the owner confirms).
- Dish pop-up: grouped options for screen readers, focus moves in and back, 48px option rows, message listing required choices still missing.
- Cart: 44px tap targets, focus handling.
- Checkout: visible keyboard focus on payment cards, keyboard hints, better contrast.
- Navbar: current page underlined, 44px buttons. Footer: Instagram handle read from settings.
- Corners: rounded-3xl / 2rem reduced to rounded-2xl across customer pages. Small grey text darkened to meet contrast.

## Needs owner input
- Real hero.jpg and story.jpg (currently placeholders), then fill heroAlt / storyAlt in src/config/media.ts.
- Plain-language label for each branded category (CATEGORY_HINTS).
- Story and hero wording in src/config/content.ts is starter copy.

## Not tested
Written and syntax-checked only. Run npm run build, then check on a phone.
