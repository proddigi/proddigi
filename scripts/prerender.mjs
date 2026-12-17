/**
 * Post-build prerender for SEO (runs after `vite build`).
 *
 * Writes one static HTML page per language and section from PRODDIGI_CMS.routes
 * (e.g. dist/es/que-hacemos/index.html), each with its own <html lang>, title,
 * description, canonical, hreflang alternates, Open Graph locale and translated
 * copy, plus dist/404.html and a multilingual sitemap.xml (written to dist/ and
 * kept in sync in public/sitemap.xml).
 * The client script then hydrates the same page (language switch, scrollspy).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const DIST = path.resolve(import.meta.dirname, "..", "dist");
const YEAR = String(new Date().getFullYear());

const source = readFileSync(path.join(DIST, "index.html"), "utf8")
  // Pages live in nested folders: assets must be root-absolute
  .replace(/(["'(])\.\/(images|api)\//g, "$1/$2/");

const CMS = extractCms(source);
const ORIGIN = CMS.meta.siteOrigin;
const SECTIONS = Object.keys(CMS.routes.en);

function extractCms(html) {
  const marker = "const PRODDIGI_CMS = ";
  const start = html.indexOf(marker);
  const endMarker = /\r?\n {6}};\r?\n/g;
  endMarker.lastIndex = start;
  const match = endMarker.exec(html);
  if (start === -1 || !match) throw new Error("prerender: PRODDIGI_CMS not found in dist/index.html");
  const literal = html.slice(start + marker.length, match.index + match[0].lastIndexOf("}") + 1);
  return new Function(`return (${literal});`)();
}

const escText = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (value) => escText(value).replace(/"/g, "&quot;");
const resolveKey = (obj, key) => key.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
const url = (lang, section) => `${ORIGIN}${CMS.routes[lang][section]}`;

function renderPage(lang, section) {
  const t = CMS.i18n[lang];
  const seo = t.seo[section] || t.seo.intro;

  // Only touch markup, never the inline application script
  const scriptStart = source.indexOf("<script>\n      /**");
  let markup = source.slice(0, scriptStart);
  const script = source.slice(scriptStart);

  markup = markup
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escText(seo.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, `$1${escAttr(seo.description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${escAttr(seo.title)}"`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*"/, `$1${escAttr(seo.description)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url(lang, section)}"`)
    .replace(/(<meta property="og:locale" content=")[^"]*"/, `$1${CMS.locales[lang]}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url(lang, section)}"`)
    .replace(/(<link rel="alternate" hreflang="([a-z-]+)" href=")[^"]*"/g, (_m, head, hreflang) =>
      `${head}${url(hreflang === "x-default" ? CMS.defaultLang : hreflang, section)}"`
    )
    // Text content: <tag … data-i18n="key">…</tag> (these elements only hold text)
    .replace(/<([a-z0-9]+)(\s(?:[^>]*?\s)?data-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, key) => {
      const value = resolveKey(t, key);
      return typeof value === "string" ? `<${tag}${attrs}>${escText(value.replace("{year}", YEAR))}</${tag}>` : m;
    })
    .replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tagHtml, key) => {
      const value = resolveKey(t, key);
      return typeof value === "string" ? tagHtml.replace(/aria-label="[^"]*"/, `aria-label="${escAttr(value)}"`) : tagHtml;
    })
    .replace(/<[^>]*\sdata-i18n-alt="([^"]+)"[^>]*>/g, (tagHtml, key) => {
      const value = resolveKey(t, key);
      return typeof value === "string" ? tagHtml.replace(/alt="[^"]*"/, `alt="${escAttr(value)}"`) : tagHtml;
    })
    // Localized internal links
    .replace(/<a href="[^"]*"([^>]*?)\sdata-section="([^"]+)"/g, (_m, mid, sec) =>
      `<a href="${CMS.routes[lang][sec] || CMS.routes[lang].intro}"${mid} data-section="${sec}"`
    )
    .replace(/data-lang="([a-z]+)" lang="\1" aria-pressed="(?:true|false)"/g, (_m, code) =>
      `data-lang="${code}" lang="${code}" aria-pressed="${code === lang}"`
    )
    // Services list (rendered by JS at runtime; prerendered here for crawlers)
    .replace('<div class="services-list" id="services-list"></div>', () => {
      const items = CMS.services
        .map(
          (svc, i) =>
            `<article class="service-item split"><div class="service-head"><span class="service-index">02.${i + 1}</span>` +
            `<h3>${escText(svc.title[lang])}</h3></div><p class="col-2">${escText(svc.description[lang])}</p></article>`
        )
        .join("");
      return `<div class="services-list" id="services-list">${items}</div>`;
    });

  return markup + script;
}

function write(route, html) {
  const dir = path.join(DIST, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
}

const written = [];
for (const lang of CMS.languages) {
  for (const section of SECTIONS) {
    write(CMS.routes[lang][section], renderPage(lang, section));
    written.push(CMS.routes[lang][section]);
  }
}

// Unknown paths: English home, not indexable
writeFileSync(
  path.join(DIST, "404.html"),
  renderPage(CMS.defaultLang, "intro").replace(
    '<meta name="viewport"',
    '<meta name="robots" content="noindex" />\n    <meta name="viewport"'
  )
);

const sitemapUrls = CMS.languages
  .flatMap((lang) =>
    SECTIONS.map((section) => {
      const alternates = [...CMS.languages, "x-default"]
        .map((alt) => {
          const altLang = alt === "x-default" ? CMS.defaultLang : alt;
          return `    <xhtml:link rel="alternate" hreflang="${alt}" href="${url(altLang, section)}" />`;
        })
        .join("\n");
      return `  <url>\n    <loc>${url(lang, section)}</loc>\n${alternates}\n  </url>`;
    })
  )
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapUrls}\n</urlset>\n`;
writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);

// Keep the committed copy in public/ in sync with the routes table
const publicSitemap = path.resolve(import.meta.dirname, "..", "public", "sitemap.xml");
let current = "";
try {
  current = readFileSync(publicSitemap, "utf8");
} catch {
  current = "";
}
if (current !== sitemap) {
  writeFileSync(publicSitemap, sitemap);
  console.log("prerender: public/sitemap.xml updated");
}

console.log(`prerender: ${written.length} pages + 404.html + sitemap.xml`);
