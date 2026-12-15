# proddigi — Barcelona Audiovisual Production

The official portfolio and showreel website for **Proddigi Films, S.L.** This
repository is the primary public-facing project and website for the
[`proddigi` GitHub account](https://github.com/proddigi).

| Resource | URL |
| --- | --- |
| Production website | [proddigi.xarop.dev](https://proddigi.xarop.dev) |
| Development preview | [proddigi.github.io/](https://proddigi.github.io/) (GitHub Pages) |
| GitHub repository | [proddigi/proddigi](https://github.com/proddigi/proddigi) |

`proddigi.xarop.dev` is the development-phase preview address. Production
deployments are hosted on GitHub Pages. The website footer displays the current year
and credits **Proddigi Films, S.L.** and [xarop.com](https://xarop.com).

## Project and deployment ownership

- **GitHub source:** `proddigi/proddigi`
- **Hosting:** GitHub Pages (static site built from `dist/`)
- **Production branch:** `main`

## Section URLs and search indexing

Each section has its own URL per language (English at the root, Spanish and
French with a prefix and translated slugs):

| Section | EN | ES | FR |
| --- | --- | --- | --- |
| Home | `/` | `/es/` | `/fr/` |
| Reel | `/reel/` | `/es/reel/` | `/fr/reel/` |
| What we do | `/what-we-do/` | `/es/que-hacemos/` | `/fr/notre-metier/` |
| About | `/about/` | `/es/nosotros/` | `/fr/a-propos/` |
| Contact | `/contact/` | `/es/contacto/` | `/fr/contact/` |

The table lives in `PRODDIGI_CMS.routes` (`index.html`). After `vite build`,
`scripts/prerender.mjs` writes a static page for every language and section
(e.g. `dist/es/que-hacemos/index.html`) with its own `<html lang>`, title,
description, canonical URL, `hreflang` alternates, `og:locale` and translated
copy, plus `dist/404.html` (`noindex`) and a multilingual
`sitemap.xml` with `xhtml:link` alternates (written to `dist/` and kept in sync in `public/sitemap.xml`). Every URL therefore returns a
real 200 page on GitHub Pages. In the browser, the URL decides the language;
only the bare English home (`/`) switches to the visitor's saved or browser
language. The language switcher moves to the equivalent URL in the other
language. The sitemap is available at `https://proddigi.xarop.dev/sitemap.xml`, and
`https://proddigi.xarop.dev/robots.txt` points crawlers to it.
`https://proddigi.xarop.dev/humans.txt` credits development to Xarop.com in
Barcelona.

The sitemap and canonical host are currently `proddigi.xarop.dev` during the
development phase. `proddigi.com` still serves a separate existing website, so
do not switch the sitemap or canonical URLs to that domain until it is
connected to GitHub Pages.

## Stack and architecture

- **Frontend:** A single semantic HTML5 document in `index.html`, with Vanilla
  CSS (custom properties, native nesting, CSS Grid and `clamp()`) and Vanilla
  JavaScript.
- **Backend:** Express server in `server.ts` for local development and
  standalone Node hosting.
- **Legacy Vercel API:** Serverless functions in `api/vimeo/` provided
  `/api/vimeo/portfolio` and `/api/vimeo/showreel`. GitHub Pages is static and
  cannot run them (see below).
- **Site copy:** Localized copy (`en`, `es`, `fr`) lives in `PRODDIGI_CMS` in
  `index.html`, following the client brief in `_docs/` (English source text;
  Spanish and French are translations). The visitor's browser language picks
  the initial language. `CURATED_PORTFOLIO` in `server.ts` still backs
  `/api/vimeo/portfolio`, but the page no longer shows a portfolio grid — only
  the showreel.

The Vimeo access token stays server-side. The portfolio endpoint uses the
authenticated Vimeo API when configured and otherwise falls back to public
Proddigi Vimeo channel data.

The contact form sends through Microsoft Graph using the client's Microsoft
365 mailbox. Messages go to `proddigifilms@gmail.com` by default, and the
visitor's validated email address is set as `Reply-To`. Gmail is only the
recipient; no Gmail account credentials are needed. Until Microsoft 365 is
configured, submitting the form opens a prefilled `mailto:` draft to that
address. The visitor must review and send it from their own email app. A
`mailto:` draft cannot reliably set `Reply-To`, so the visitor's email is
included in the message body until Microsoft Graph is configured.

## Local development

Install the pinned package manager with [Corepack](https://nodejs.org/api/corepack.html)
if `pnpm` is not already available, then install dependencies and start the
development server:

```bash
corepack pnpm install
corepack pnpm dev
```

Useful commands:

```bash
corepack pnpm build    # Build the production site into dist/
corepack pnpm lint     # Type-check with tsc --noEmit
corepack pnpm start    # Start the production Express server (Node 22+)
```

## Deploy to GitHub Pages

GitHub Pages only serves static files, so the site is deployed from the Vite
build output (`dist/`), typically with a GitHub Actions workflow
(**Settings → Pages → Source: GitHub Actions**) that runs `pnpm run build` and
publishes `dist/` on pushes to `main`. Set the custom domain
(`proddigi.xarop.dev`) under **Settings → Pages**.

### Custom domain and DNS

During development, `proddigi.xarop.dev` is served from GitHub Pages through
DNS records on the `xarop.dev` zone:

| Host | Type | Value |
| --- | --- | --- |
| `proddigi` | `CNAME` | `xarop.github.io.` |
| `_github-pages-challenge-xarop` | `TXT` | GitHub Pages domain verification value |

Check the CNAME with `nslookup -type=CNAME proddigi.xarop.dev`.

**Switching to the final domain `proddigi.com`:** the domain currently serves a
separate website. When the client approves the go-live, change the DNS of
`proddigi.com` (at its DNS provider/registrar) so it points to this repository's
GitHub Pages site. **Only the website records change** (`@` and `www`). Email
(`MX`, `SPF`, `DKIM`, `DMARC`, autodiscover) and every other record of the
domain stay exactly as they are. This replaces the old website, so agree the
date with the client first, and note the current records before changing them
(for rollback).

1. **Verify the domain in GitHub first** (prevents domain takeover): in the
   GitHub account/organization **Settings → Pages → Add a domain**, enter
   `proddigi.com` and create the `_github-pages-challenge-<account>` `TXT` record
   GitHub shows, then click **Verify**.
2. **Lower the TTL** of the existing `proddigi.com` records (for example to 300
   seconds) a day before the switch, so the change propagates quickly.
3. **Replace the existing apex records** (`@`) with the GitHub Pages addresses.
   Remove any old `A`, `AAAA` or `CNAME` records on `@` that point to the old
   host:

   | Host | Type | Value |
   | --- | --- | --- |
   | `@` | `A` | `185.199.108.153` |
   | `@` | `A` | `185.199.109.153` |
   | `@` | `A` | `185.199.110.153` |
   | `@` | `A` | `185.199.111.153` |
   | `@` | `AAAA` | `2606:50c0:8000::153` |
   | `@` | `AAAA` | `2606:50c0:8001::153` |
   | `@` | `AAAA` | `2606:50c0:8002::153` |
   | `@` | `AAAA` | `2606:50c0:8003::153` |
   | `www` | `CNAME` | `xarop.github.io.` |

   Confirm these against the
   [GitHub Pages documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
   before applying them, as they can change. Leave all other records
   (`MX`, `TXT`/SPF/DKIM/DMARC, `CNAME` for autodiscover, subdomains, etc.)
   untouched, so email and other services keep working.
4. In the repository, set the custom domain to `proddigi.com` under
   **Settings → Pages** (and update the `CNAME` file). Wait for the DNS check
   to pass, then enable **Enforce HTTPS** (the certificate can take a while).
5. Check with `nslookup proddigi.com` and `nslookup -type=CNAME www.proddigi.com`.
6. Switch the sitemap, canonical URLs, `robots.txt`, `humans.txt` and this
   README from `proddigi.xarop.dev` to `proddigi.com`, and make
   `proddigi.xarop.dev` redirect or stop being indexed.
7. Restore the TTL to its normal value once everything works.

> The Pages workflow, the `CNAME` file and the prerendered `404.html` are in
> the repository.

### Server-side features on static hosting

The Express server (`server.ts`) and `api/` functions do not run on GitHub
Pages. That affects:

- `/api/vimeo/portfolio` and `/api/vimeo/showreel` — the site must use fallback
  data, or the endpoints must be hosted elsewhere (any Node host or serverless
  provider) and called from the frontend.
- `POST /api/contact` (Microsoft 365 delivery) — needs a backend with the
  `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET` and `CONTACT_FROM_EMAIL`
  secrets. Never put these in the frontend or in Git. Without a backend, the
  form falls back to a prefilled `mailto:` draft to `proddigifilms@gmail.com`.
- `VIMEO_ACCESS_TOKEN` must stay server-side; do not use it in the static build.

## Verification

After a deployment, check the website and both JSON endpoints:

```text
https://proddigi.xarop.dev/
https://proddigi.xarop.dev/reel/
https://proddigi.xarop.dev/es/que-hacemos/
https://proddigi.xarop.dev/fr/a-propos/
https://proddigi.xarop.dev/contact/
https://proddigi.xarop.dev/sitemap.xml
https://proddigi.xarop.dev/robots.txt
https://proddigi.xarop.dev/humans.txt
https://proddigi.xarop.dev/api/vimeo/portfolio
https://proddigi.xarop.dev/api/vimeo/showreel
```

## Repository map

- `index.html` — Website, styles, localized content, and client-side behavior
- `server.ts` — Express development/standalone server and Vimeo data layer
- `api/vimeo/` — Legacy Vercel serverless functions (not used on GitHub Pages)
- `vercel.json` — Legacy Vercel configuration (remove once migration is done)
- `public/images/` — Portfolio and studio imagery
- `DESIGN.md` — Visual system and layout guidelines
- `AGENTS.md` — Architecture and engineering constraints

---

© 2026 Proddigi Films, S.L. · Barcelona · Developed in Barcelona by
[xarop.com](https://xarop.com).

