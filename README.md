# proddigi — Barcelona Audiovisual Production

The official portfolio and showreel website for **Proddigi Films, S.L.** This
repository is the primary public-facing project and website for the
[`proddigi` GitHub account](https://github.com/proddigi).

| Resource | URL |
| --- | --- |
| Production website | [proddigi.vercel.app](https://proddigi.vercel.app) |
| Development preview | [proddigi.xarop.dev](https://proddigi.xarop.dev) |
| GitHub repository | [proddigi/proddigi](https://github.com/proddigi/proddigi) |
| Vercel project | [proddigi/proddigi](https://vercel.com/proddigi/proddigi) |

`proddigi.xarop.dev` is the development-phase preview address. Production
deployments are hosted on Vercel. The website footer displays the current year
and credits **Proddigi Films, S.L.** and [xarop.com](https://xarop.com).

## Project and deployment ownership

- **GitHub source:** `proddigi/proddigi`
- **Vercel workspace/project:** `proddigi` / `proddigi`
- **Vercel account:** `proddigi` (`proddigifilms@gmail.com`)
- **Production branch:** `main`

The Vercel project is connected to this GitHub repository. Pushing a commit to
`main` triggers a production deployment; pushes to other branches and pull
requests create preview deployments.

## Section URLs and search indexing

The main navigation provides direct URLs for each section:

| Section | URL |
| --- | --- |
| Home | `https://proddigi.xarop.dev/` |
| Portfolio | `https://proddigi.xarop.dev/portafoli` |
| Services | `https://proddigi.xarop.dev/serveis` |
| Studio | `https://proddigi.xarop.dev/estudi` |
| Contact | `https://proddigi.xarop.dev/contacte` |

Vercel rewrites these paths to the single-page site, which scrolls to the
requested section and updates its page metadata and canonical URL. The sitemap
is available at `https://proddigi.xarop.dev/sitemap.xml`, and
`https://proddigi.xarop.dev/robots.txt` points crawlers to it.
`https://proddigi.xarop.dev/humans.txt` credits development to Xarop.com in
Barcelona.

The sitemap and canonical host are currently `proddigi.xarop.dev` during the
development phase. `proddigi.com` still serves a separate existing website, so
do not switch the sitemap or canonical URLs to that domain until it is
connected to this Vercel project.

## Stack and architecture

- **Frontend:** A single semantic HTML5 document in `index.html`, with Vanilla
  CSS (custom properties, native nesting, CSS Grid and `clamp()`) and Vanilla
  JavaScript.
- **Backend:** Express server in `server.ts` for local development and
  standalone Node hosting.
- **Vercel API:** Serverless functions in `api/vimeo/` provide
  `/api/vimeo/portfolio` and `/api/vimeo/showreel`.
- **Portfolio data:** Localized copy (`ca`, `es`, `en`) and fallback data are
  defined in `PRODDIGI_CMS` in `index.html` and `CURATED_PORTFOLIO` in
  `server.ts`.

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

## Deploy to Vercel

The repository is already configured for Vercel in `vercel.json`:

- **Framework preset:** Vite
- **Build command:** `pnpm run build`
- **Output directory:** `dist`
- **Production branch:** `main`
- **API functions:** `api/vimeo/portfolio.ts` and `api/vimeo/showreel.ts`

For a new Vercel project, import `proddigi/proddigi` from GitHub and use the
repository root as the project root. Vercel detects `pnpm-lock.yaml` and the
`packageManager` version from `package.json`; pushes to `main` deploy to
production automatically.

### Vercel environment variables

Configure these under **Project Settings → Environment Variables**. Add the
Microsoft 365 values to Production and Preview as appropriate:

| Variable | Required | Purpose |
| --- | --- | --- |
| `VIMEO_ACCESS_TOKEN` | No | Server-side Vimeo API access token |
| `VIMEO_SHOWCASE_ID` | No | Optional Vimeo showcase/album ID used with the token |
| `MS_TENANT_ID` | Yes for contact email | Microsoft Entra tenant ID |
| `MS_CLIENT_ID` | Yes for contact email | Entra app registration's application/client ID |
| `MS_CLIENT_SECRET` | Yes for contact email | Entra app secret; store only as a Vercel secret |
| `CONTACT_FROM_EMAIL` | Yes for contact email | Licensed Exchange Online mailbox authorized to send |
| `CONTACT_TO_EMAIL` | No | Destination inbox; defaults to `proddigifilms@gmail.com` |

Do not add secrets to the frontend, Git, or this README. Without these
Microsoft 365 variables, the contact endpoint reports that delivery is not
configured and the form opens a prefilled `mailto:` draft instead. The public
Vimeo channel fallback remains available without the Vimeo variables.

### Configure Microsoft 365 mail delivery

Ask the client's Microsoft 365 administrator to:

1. Confirm the sender address (for example, `hola@proddigi.com`) is an active
   Exchange Online mailbox.
2. Register a single-tenant application in Microsoft Entra ID.
3. Add the Microsoft Graph **Application** permission `Mail.Send` and grant
   tenant-wide admin consent. The contact endpoint uses the client-credentials
   flow and sends through `/users/{CONTACT_FROM_EMAIL}/sendMail`.
4. Restrict the application's mailbox access to the sender mailbox using
   Exchange Online Application RBAC (or the tenant's approved equivalent).
5. Create a client secret and enter the tenant ID, client ID, secret, and
   sender mailbox directly in the Vercel environment settings. Never send the
   secret through chat, email, or commit it to Git.

The form submits to `POST /api/contact`. The server validates the visitor's
name, email, project type, and message, then sets the visitor's email as the
message's `Reply-To`. It only displays the success message after Microsoft
Graph accepts the message. If Microsoft 365 is not configured, it opens a
prefilled `mailto:` draft to `proddigifilms@gmail.com`; the visitor must send
the draft manually. The submitted email is included in the body because a
`mailto:` draft cannot reliably set `Reply-To`. Set `CONTACT_TO_EMAIL` to
another address in Vercel if the default Gmail inbox should change.

## Verification

After a deployment, check the website and both JSON endpoints:

```text
https://proddigi.vercel.app/
https://proddigi.xarop.dev/portafoli
https://proddigi.xarop.dev/serveis
https://proddigi.xarop.dev/estudi
https://proddigi.xarop.dev/contacte
https://proddigi.xarop.dev/sitemap.xml
https://proddigi.xarop.dev/robots.txt
https://proddigi.xarop.dev/humans.txt
https://proddigi.vercel.app/api/vimeo/portfolio
https://proddigi.vercel.app/api/vimeo/showreel
```

## Repository map

- `index.html` — Website, styles, localized content, and client-side behavior
- `server.ts` — Express development/standalone server and Vimeo data layer
- `api/vimeo/` — Vercel serverless API functions
- `vercel.json` — Vercel framework, build, and output configuration
- `public/images/` — Portfolio and studio imagery
- `DESIGN.md` — Visual system and layout guidelines
- `AGENTS.md` — Architecture and engineering constraints

---

© 2026 Proddigi Films, S.L. · Barcelona · Developed in Barcelona by
[xarop.com](https://xarop.com).

