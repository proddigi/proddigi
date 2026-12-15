# DESIGN.md — Proddigi Cinema-First Visual System

## 1. Aesthetic Direction

**Proddigi** follows a cinema-first editorial minimalism modeled on 16:9 screening frames and print monographs. Every container uses crisp **90-degree straight edges (`border-radius: 0`)** with generous negative space and hairline structural dividers. Brand assets and copy come from the client brief in `_docs/` (`CONTENIDO WEBSITE 2027`, `TIPOGRAFIA`, `LOGO-ICONO_27_FINAL`).

## 2. Brand Assets

- **Logo**: `public/images/brand/proddigi-logo.svg` ("Para reducción" cut, suited to small header sizes). Inlined in the header with `fill: currentColor` — white in dark mode, brand blue in light mode.
- **Icon**: `public/images/brand/pd-icon-outline.svg` — "contornos inclinados" version (client preference). Used as favicon (internal `prefers-color-scheme` style: `#1A55B5` on light browser chrome, `#8FB0EC` on dark) and as the large mark in `#about`.

## 3. Color System (60-30-10 + Brand Blue)

### Dark Mode (Default — `data-theme="dark"`)
- **Canvas (`--bg`)**: `#0A0A0B`
- **Elevated Surface (`--surface`)**: `#141416`
- **Primary Ink (`--text`)**: `#F4F4F5`
- **Muted Metadata (`--text-muted`)**: `#8E8E93`
- **Brand (`--brand`)**: `#6B95E0` (lighter tint of the logo blue, for legible text on dark)

### Light Mode (`data-theme="light"`)
- **Canvas (`--bg`)**: `#FAFAFA`
- **Elevated Surface (`--surface`)**: `#FFFFFF`
- **Primary Ink (`--text`)**: `#111113`
- **Muted Metadata (`--text-muted`)**: `#636366`
- **Brand (`--brand`)**: `#1A55B5` (logo blue)

### Usage
- Blacks and greys carry the layout; **blue** is reserved to differentiate titles and states: section numbers, service indexes, active nav underline, contact email, anniversary years.
- **REC red (`--accent`)** `#E12D39` / `#C81E2B` is only used by the blinking `REC` dot in `#contact`.

## 4. Typography

- **Brand typeface**: Helvetica Neue LT Pro Condensed (Light, Condensed, Medium, Bold, Heavy) via `@font-face` `local()` sources. Requires a webfont licence to self-host; until then the web fallback is **Roboto Condensed** (Google Fonts).
- **Titles**: uppercase, bold condensed, `letter-spacing: var(--tracking-title)` (0.04em), `line-height: 1`.
- **Body**: condensed, `letter-spacing: var(--tracking-body)`, `line-height: 1.3`, paragraph gap `0.5em`, **justified** (`.prose`, with hyphenation; left-aligned below 600px to avoid rivers).
- **Fluid Scale**: Hero `clamp(2.75rem, 1.8rem + 4.6vw, 6rem)`, section headings `clamp(2.25rem, 1.8rem + 2vw, 3.5rem)`, body `clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)`.

## 5. Layout & Section Architecture

1. **Sticky Header**: logo — `Reel · What we do · About · Contact` — `English · Español · Français` + bare theme switch. Collapses to logo + hamburger drawer at `<= 960px`.
2. **Introduction (`#intro`, `/`)**: full-bleed still with "Film & photography production." headline, tagline "A cinematic eye. A collaborative spirit." and "Since 2002.", followed by the intro copy in two columns.
3. **Reel (`#reel`)**: 16:9 showreel poster opening the `<dialog>` Vimeo player, with the confidentiality and AI notices.
4. **What we do (`#what-we-do`)**: five typographic rows (index · title · description), no icons, closing capabilities line.
5. **About (`#about`)**: `pd` outline mark + four justified paragraphs.
6. **Contact (`#contact`)**: "Let's talk.", `info@proddigi.com`, Barcelona, `REC` indicator and inquiry form.
7. **Footer**: copyright, xarop.com credit, and the **2027-only** anniversary signature "25 years of Proddigi. 2002–2027" (preview with `?anniversary`).
