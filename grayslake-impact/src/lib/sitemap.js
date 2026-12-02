// The sitemap's URL list and per-page lastmod. Used by scripts/build-seo-files.js
// and tested in pipeline/test/seo.test.mjs.
//
// lastmod used to be the site-wide "Last updated" date on every URL, so it
// said nothing about which page changed and search engines learn to ignore a
// lastmod like that. Now each page's date is the newest Updates-log line that
// links to it. The home page summarises the whole site, so it takes the
// site-wide date. A page no update line links to gets no <lastmod> rather
// than a guessed one.

export const SITEMAP_ROUTES = [
  ['/', '1.0', 'weekly'],
  ['/project', '0.9', 'weekly'],
  ['/timeline', '0.9', 'weekly'],
  ['/records', '0.9', 'monthly'],
  ['/records/t5', '0.9', 'weekly'],
  ['/records/t5/ord-2024-0-37', '0.6', 'yearly'],
  ['/records/t5/ord-2024-0-38', '0.6', 'yearly'],
  ['/records/t5/ord-2025-0-05', '0.6', 'yearly'],
  ['/records/t5/ord-2025-0-06', '0.6', 'yearly'],
  ['/records/t5/ord-2025-0-21', '0.6', 'yearly'],
  ['/map', '0.8', 'monthly'],
  ['/figures', '0.8', 'weekly'],
  ['/documents', '0.8', 'weekly'],
  ['/questions', '0.7', 'monthly'],
  ['/actions', '0.7', 'weekly'],
  ['/press', '0.6', 'monthly'],
  ['/updates', '0.6', 'weekly'],
  ['/methodology', '0.5', 'monthly'],
  ['/agreement', '0.8', 'monthly'],
  ['/about', '0.5', 'yearly'],
  ['/accessibility', '0.3', 'yearly'],
  ['/privacy', '0.3', 'yearly'],
]

const pathOf = link => (link ?? '').split('#')[0].split('?')[0]

/** Newest Updates-log date for one route, or null if no line links to it. */
export function lastmodFor(route, updates, siteLastUpdated) {
  if (route === '/') return siteLastUpdated ?? null
  // The Updates page lists every line, so it changes whenever any line is added.
  if (route === '/updates') return siteLastUpdated ?? null
  // `also` lists the other pages one change touched (a new source shows on the
  // Documents page; a status line on the Deal and Actions pages).
  const touches = u => [u.link, ...(u.also ?? [])].map(pathOf).includes(route)
  const dates = updates.filter(touches).map(u => u.date).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
  return dates.length ? dates.sort().pop() : null
}

export function sitemapXml(origin, updates, siteLastUpdated) {
  const urls = SITEMAP_ROUTES.map(([path, priority, changefreq]) => {
    const lastmod = lastmodFor(path, updates, siteLastUpdated)
    return `  <url>
    <loc>${origin}${path}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`
}
