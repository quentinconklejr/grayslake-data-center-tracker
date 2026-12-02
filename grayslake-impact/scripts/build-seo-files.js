import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE_ORIGIN } from '../src/data/pageMeta.js'
import { LAST_UPDATED_ISO } from '../src/data/siteConfig.js'
import { timelineEvents } from '../src/data/timeline.js'
import { updates } from '../src/data/updates.js'
import { sitemapXml } from '../src/lib/sitemap.js'

const dist = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'dist')

// The newest dated line in the Updates log (computed in siteConfig.js). Used
// for the feed; the sitemap dates each page on its own (src/lib/sitemap.js).
const lastmod = LAST_UPDATED_ISO

const sitemap = sitemapXml(SITE_ORIGIN, updates, LAST_UPDATED_ISO)

const robots = `# Grayslake Data Center Tracker
User-agent: *
Allow: /
Sitemap: ${SITE_ORIGIN}/sitemap.xml`

// Generate RSS Feed (feed.xml)
const rssItems = timelineEvents.slice(0, 10).map(e => `    <item>
      <title><![CDATA[${e.title}]]></title>
      <link>${SITE_ORIGIN}/timeline</link>
      <description><![CDATA[${e.description || e.title}]]></description>
      <pubDate>${new Date(e.date || lastmod).toUTCString()}</pubDate>
      <guid>${SITE_ORIGIN}/timeline#${e.date}</guid>
    </item>`).join('\n')

const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Grayslake Data Center Tracker Updates</title>
    <link>${SITE_ORIGIN}</link>
    <description>Public records, land deeds, and filing updates for T5 @ Chicago IV in Grayslake, IL.</description>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>`

writeFileSync(join(dist, 'sitemap.xml'), sitemap)
writeFileSync(join(dist, 'robots.txt'), robots)
writeFileSync(join(dist, 'feed.xml'), rssFeed)

console.log(`build-seo-files: sitemap.xml, robots.txt, feed.xml generated.`)
