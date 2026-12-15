# DESIGN.md — Proddigi Cinema-First Visual System

## 1. Aesthetic Direction

**Proddigi** follows a cinema-first editorial minimalism modeled on 16:9 screening frames and print monographs. Every container uses crisp **90-degree straight edges (`border-radius: 0`)** with generous negative space and hairline structural dividers. Brand assets and copy come from the client brief in `_docs/` (`CONTENIDO WEBSITE 2027`, `TIPOGRAFIA`, `LOGO-ICONO_27_FINAL`).

## 2. Client Requirements (brief of 15 Dec 2026)

Source documents in `_docs/` (kept out of git): `CONTENIDO WEBSITE 2027 - 261215.docx`, `TIPOGRAFIA.docx`, `OneDrive_1_15-12-2026.zip` (`LOGO-ICONO_27_FINAL`).

### Content & structure (`CONTENIDO WEBSITE 2027`)
- **Header**: `PRODDIGI` — `Reel · What we do · About · Contact` — `English · Español · Français`.
- **Introduction**: "Film & photography production." + three short paragraphs (Barcelona-based production company for corporate and marketing communications; core team + network of specialists; every stage from concept to filming, editing and sound) + "A cinematic eye. A collaborative spirit." + "Since 2002." (dropped from the hero: redundant with the anniversary pre-title "2002–2027")
- **Reel**: must carry two notices — most work is confidential (internal audiences), and some reel visuals are partially or fully AI-generated, with faces and sensitive details altered by AI for privacy and confidentiality.
- **What we do**: exactly five services — Meetings & Events · Interviews & Filmed messages · Campaigns & Launches · Training & Education · Event Photography — plus the capabilities line (concept, filming, editing, sound design, motion graphics, CGI, AI-generated imagery).
- **About**: four paragraphs (25 years in corporate audiovisual production; pharmaceutical focus — Marketing, Brand Teams, Medical Affairs, Training; compact core team + freelancers; mostly EU with international productions).
- **Contact**: "Let's talk." · `info@proddigi.com` (pending client confirmation) · Barcelona. No phone, street address or portfolio grid.
- **Anniversary signature, 2027 only**: "25 years of Proddigi. 2002–2027". The site goes live in 2027, so it is always visible — as the hero pre-title above the H1 and in the footer; remove both when the campaign ends.
- English is the source text; Spanish and French are translations to be reviewed by the client.

### Typography (`TIPOGRAFIA`)
- Family: **Helvetica Neue LT Pro Condensed**; other widths of the family are acceptable but condensed is preferred.
- **Titles**: mostly uppercase (lowercase allowed for subtitles), condensed bold, spacing "1.0" (Word). Weight contrast (light / medium / bold / heavy) is welcome.
- **Body**: lowercase condensed, spacing "0.7" (Word).
- Line spacing 1.0 inside paragraphs; small extra gap (0.3–0.5) between paragraphs.
- Text preferably **justified**.
- Colour: blacks and greys first; **blue** to differentiate specific titles.
- **Resolved from the .docx XML** (both client documents are formatted with these rules): "spacing" is Word **character spacing, expanded** — `w:spacing w:val="20"` (+1.0pt) on 14pt bold titles and `w:val="14"` (+0.7pt) on 11pt body, in "Helvetica Neue LT Pro 57 Condensed". Line spacing is Word "single"; paragraphs have 3pt after (`w:after="60"`).

### Logo & icon (`LOGO-ICONO_27_FINAL`)
- Main logo in blue / white / black, with a "Para reducción" cut for small sizes.
- Icon: **"contornos inclinados" (outline) version preferred** over "placas inclinadas" (filled).
- Brand blue: `#1A55B5`.

## 3. Brand Assets

- **Logo**: `public/images/brand/proddigi-logo.svg` ("Para reducción" cut, suited to small header sizes). Inlined in the header with `fill: currentColor` — always blue (`--brand`: logo blue `#1A55B5` in light mode, its lighter tint `#6B95E0` in dark mode, same as the About mark).
- **Icon**: `public/images/brand/pd-icon-outline.svg` — "contornos inclinados" version (client preference). Used as favicon (internal `prefers-color-scheme` style: `#1A55B5` on light browser chrome, `#8FB0EC` on dark) and as the large mark in `#about`.

## 4. Color System (60-30-10 + Brand Blue)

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

## 5. Typography

- **Brand typeface**: Helvetica Neue LT Pro Condensed (Light, Condensed, Medium, Bold, Heavy) via `@font-face` `local()` sources. Requires a webfont licence to self-host; until then the web fallback is **Roboto Condensed** (Google Fonts).
- **Titles**: uppercase, bold condensed, `letter-spacing: var(--tracking-title)` (0.07em ≈ +1pt at 14pt), `line-height: 1`.
- **Body**: condensed, `letter-spacing: var(--tracking-body)` (0.064em ≈ +0.7pt at 11pt), `line-height: 1.2` (Word single), paragraph gap `1em` (client asked for more air than the 3pt of the Word documents), **justified** (`.prose`, with hyphenation; left-aligned below 600px to avoid rivers).
- **Fluid Scale**: Hero `clamp(2.75rem, 1.8rem + 4.6vw, 6rem)`, section headings `clamp(2.25rem, 1.8rem + 2vw, 3.5rem)`, body `clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)`.

## 6. Layout & Section Architecture

**Shared grid**: every section uses the `.split` utility — two columns `var(--grid-cols)` (`5fr / 7fr`) with `var(--grid-gap)`. Left column: headings, labels and asides (intro lead, service number + title, About mark, contact details). Right column (`.col-2`): content (body copy, service descriptions, reel notes, capabilities line, form). Full-width items use `.span-all` (hero headline, reel player). All right-hand text therefore starts on the same vertical line; no per-section `max-width`. Below 1024px it collapses to one column.


1. **Sticky Header**: logo — `Reel · What we do · About · Contact` — `English · Español · Français` + bare theme switch. Collapses to logo + hamburger drawer at `<= 960px`.
2. **Introduction (`#intro`, `/`)**: full-bleed still with the anniversary pre-title ("25 years of Proddigi. 2002–2027", years in blue), "Film & photography production." headline, and tagline "A cinematic eye. A collaborative spirit.", followed by the intro copy in two columns.
3. **Reel (`#reel`)**: Vimeo player embedded directly in the page (16:9, no modal — client request), with the confidentiality and AI notices. The hero "Watch the reel" button scrolls to it and starts playback.
4. **What we do (`#what-we-do`)**: five typographic rows (index · title · description), no icons, closing capabilities line. Service indexes are numbered under the section number (`02.1`, `02.2`… derived from the section kicker) so they read as sub-items, not as new sections.
5. **About (`#about`)**: `pd` outline mark + four justified paragraphs.
6. **Contact (`#contact`)**: "Let's talk.", `info@proddigi.com`, Barcelona, `REC` indicator and inquiry form.
7. **Footer**: copyright, xarop.com credit, and the anniversary signature "25 years of Proddigi. 2002–2027" (always visible; remove after 2027).
