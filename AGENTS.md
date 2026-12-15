# AGENTS.md — Engineering & Architecture Guidelines

This document defines the strict architectural constraints for maintaining and extending the **proddigi** codebase.

## Core Technical Rules

1. **No CSS Utility Frameworks in `index.html`**
   - Do **not** introduce Tailwind CSS, Bootstrap, or utility-class frameworks into `index.html`.
   - Write clean semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<figcaption>`, `<hgroup>`, `<footer>`) and Vanilla CSS using CSS Custom Properties and native CSS nesting.
2. **Straight-Edge Cinema Geometry**
   - Maintain `border-radius: 0` across all frames, thumbnails, cards, inputs, buttons, and the embedded reel player.
3. **Theme & Icon Restraint**
   - Default to Dark Mode (`html[data-theme="dark"]`) and support Light Mode (`html[data-theme="light"]`).
   - Keep the theme toggle minimal with no text labels and no sun/moon icons.
   - Avoid decorative stock icons inside the What we do (`#what-we-do`) list.
   - The blinking crimson `REC` indicator (`#contact`) is the sole intentional status pulse in the UI.
4. **Multilingual Consistency (`en` / `es` / `fr`)**
   - Every visible string and accessibility label must be defined across `en`, `es`, and `fr` in `PRODDIGI_CMS.i18n`.
   - Each language has its own URLs (`PRODDIGI_CMS.routes`: `/`, `/es/…`, `/fr/…` with translated slugs). `scripts/prerender.mjs` (run by `npm run build`) generates one static page per language and section with `lang`, title, description, canonical, `hreflang` and translated copy, plus `404.html` and the multilingual `sitemap.xml`. Mark any new translatable element with `data-i18n` / `data-i18n-aria` / `data-i18n-alt` so both the client and the prerender pick it up; `data-i18n` elements must contain text only. Use root-absolute asset paths (`/images/…`).
   - Changing language must immediately re-render static `[data-i18n]` elements, services, project-type options, form placeholders, and accessibility labels (`[data-i18n-aria]`, `[data-i18n-alt]`).
5. **Vimeo API & Server Architecture (`server.ts`)**
   - Keep Vimeo access tokens strictly server-side (`process.env.VIMEO_ACCESS_TOKEN`). Never expose secrets or render API-key input forms in the UI.
   - Keep `server.ts` compatible with both `tsx server.ts` and Node 22 native TypeScript execution (`node server.ts`) by avoiding non-erasable TypeScript syntax such as `enum` or constructor parameter properties.
   - The showreel is embedded inline in `#reel` (`#reel-iframe`, lazy-loaded, `dnt=1`) — client request: no modal/lightbox. Its Vimeo ID comes from `/api/vimeo/showreel` with `PRODDIGI_CMS.showreel` as fallback.
6. **Scrollspy & Motion Performance**
   - Only animate compositor properties (`opacity`, `transform`).
   - Respect `@media (prefers-reduced-motion: reduce)`.
   - Keep programmatic smooth-scroll locking intact so intermediate sections do not flicker active navigation states during anchor jumps.

7. **Brand Identity (`_docs/`)**
   - Logo and `pd` icon come from the client's `LOGO-ICONO_27_FINAL` pack (`public/images/brand/`). The header logo and About mark are inline SVGs using `currentColor`; the favicon is `pd-icon-outline.svg` (preferred "contornos inclinados" version) with an internal `prefers-color-scheme` style so it reads on light and dark browser chrome.
   - Typography is Helvetica Neue LT Pro Condensed (fallback Roboto Condensed): uppercase bold condensed titles, condensed body, tight leading, justified copy. Brand blue `#1A55B5` (`--brand`) is the only colour accent for titles and active states.
   - The anniversary signature ("25 years of Proddigi. 2002–2027") is always visible as the hero pre-title and in the footer (the site launches in 2027); remove both manually when the 2027 campaign ends.

## Verification Checklist

Before completing any change, run:

- `npm run build` (`vite build`)
- `npm run lint` (`tsc --noEmit`)
- Verify `/api/vimeo/portfolio` and `/api/vimeo/showreel` return valid JSON.
- Check that `dist/` contains the 15 localized pages (`prerender: 15 pages + 404.html + sitemap.xml`).
