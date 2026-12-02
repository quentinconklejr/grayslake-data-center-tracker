// Search fixes (Dec 1, 2026): titles, redirects, sitemap dates, record links.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pageMeta, fullTitle } from '../../src/data/pageMeta.js'
import { SITEMAP_ROUTES, lastmodFor, sitemapXml } from '../../src/lib/sitemap.js'
import { updates } from '../../src/data/updates.js'
import { ROOT } from '../lib/config.mjs'

test('seo: the three high-impression pages have searched wording in titles under 60 characters', () => {
  const want = { '/': /T5 Data Center Grayslake/, '/timeline': /Grayslake Data Center Timeline/, '/documents': /Grayslake Data Center/ }
  for (const [route, re] of Object.entries(want)) {
    const t = fullTitle(pageMeta[route].title)
    assert.ok(t.length < 60, `${route}: "${t}" is ${t.length} characters`)
    assert.match(t, re, route)
  }
})

test('seo: no em dashes in any title or description', () => {
  for (const [route, m] of Object.entries(pageMeta)) {
    assert.ok(!/—/.test(m.title ?? ''), `${route} title`)
    assert.ok(!/—/.test(m.description ?? ''), `${route} description`)
  }
})

test('seo: a title naming Grayslake gets no suffix; others do', () => {
  assert.equal(fullTitle('Grayslake Data Center Map'), 'Grayslake Data Center Map')
  assert.equal(fullTitle('T5 Data Center Grayslake: Location'), 'T5 Data Center Grayslake: Location')
  assert.equal(fullTitle('About'), 'About | Grayslake Data Center Tracker')
  assert.equal(fullTitle(undefined), 'Grayslake Data Center Tracker')
})

test('seo: every client-side redirect route is a server 301 and is not in the sitemap', () => {
  const app = readFileSync(join(ROOT, 'src/App.jsx'), 'utf8')
  const clientRedirects = [...app.matchAll(/<Route path="([^"]+)" element=\{<Navigate to="([^"]+)"/g)].map(m => ({ source: m[1], destination: m[2] }))
  assert.ok(clientRedirects.length >= 9)
  const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'))
  const sitemapPaths = new Set(SITEMAP_ROUTES.map(r => r[0]))
  for (const r of clientRedirects) {
    const server = vercel.redirects.find(x => x.source === r.source)
    assert.ok(server, `${r.source} has no server redirect`)
    assert.equal(server.statusCode, 301, `${r.source} is not a 301`)
    assert.equal(server.destination, r.destination, `${r.source} goes somewhere else on the server`)
    assert.ok(!sitemapPaths.has(r.source), `${r.source} is in the sitemap`)
  }
})

test('seo: every sitemap URL is a real page with its own title and description', () => {
  for (const [path] of SITEMAP_ROUTES) {
    assert.ok(pageMeta[path]?.title && pageMeta[path]?.description, path)
  }
})

test('seo: sitemap lastmod is per page, from the Updates log', () => {
  const log = [
    { date: '2026-10-06', link: '/timeline' },
    { date: '2026-12-01', link: '/timeline' },
    { date: '2026-11-02', link: '/agreement#revenue-claims' },
  ]
  assert.equal(lastmodFor('/timeline', log, '2026-12-01'), '2026-12-01')
  assert.equal(lastmodFor('/agreement', log, '2026-12-01'), '2026-11-02', 'a hash link counts for its page')
  assert.equal(lastmodFor('/about', log, '2026-12-01'), null, 'no line links to it: no date rather than a guess')
  assert.equal(lastmodFor('/', log, '2026-12-01'), '2026-12-01')
  const xml = sitemapXml('https://example.org', log, '2026-12-01')
  assert.match(xml, /<loc>https:\/\/example\.org\/about<\/loc>\n    <changefreq>/)
  const real = sitemapXml('https://example.org', updates, '2026-12-01')
  assert.ok((real.match(/<lastmod>/g) ?? []).length < SITEMAP_ROUTES.length, 'not every page carries the site-wide date')
})

test('seo: an update line’s extra pages (`also`) are real sitemap pages', () => {
  const paths = new Set(SITEMAP_ROUTES.map(r => r[0]))
  for (const u of updates) for (const p of u.also ?? []) assert.ok(paths.has(p), `${u.date} ${u.title}: ${p}`)
  assert.equal(lastmodFor('/documents', [{ date: '2026-12-01', link: '/timeline', also: ['/documents'] }], '2026-12-01'), '2026-12-01')
})

test('seo: /records links every ordinance page', () => {
  const src = readFileSync(join(ROOT, 'src/pages/Records.jsx'), 'utf8')
  assert.match(src, /recordsDocuments\.map\(/)
  assert.match(src, /to=\{`\/records\/t5\/\$\{d\.id\}`\}/)
})
