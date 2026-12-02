// Village News Flash stubs: a one-line post that links to the real press
// release. The press release must become the item (2026-11-06 court statement,
// 2026-11-23 permit release). No network: HTTP is a stub.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import newsflash, { linkedDocument } from '../lib/fetchers/village-newsflash.mjs'
import { runFetchers } from '../lib/runner.mjs'
import { openStore } from '../lib/store.mjs'
import { loadRegistry } from '../lib/registry.mjs'
import { loadPipelineConfig } from '../lib/config.mjs'
import { takeWarnings } from '../lib/log.mjs'

const quietly = async fn => { const w = console.warn; console.warn = () => {}; try { return await fn() } finally { console.warn = w; takeWarnings() } }
const html = (body, finalUrl = '') => ({ ok: true, status: 200, bytes: Buffer.from(body), contentType: 'text/html; charset=utf-8', finalUrl })

const POST_URL = 'https://www.villageofgrayslake.com/CivicAlerts.aspx?aid=2071'
const FINAL = 'https://www.villageofgrayslake.com/m/newsflash/home/detail/2071'
// The shape of the real page: site navigation with other DocumentCenter
// links, then the post, then "Related News".
const stubPage = `<html><head><title>Village of Grayslake Statement Regarding Lake County Circuit Court Hearing On November 6, 2026</title></head><body>
  <nav><a href="/DocumentCenter/View/11155/Grayslake-Sign-Code---February-2-2021">Sign Code</a>
  <a href="/DocumentCenter/View/11837/EV-Grant-Program-Flyer">EV Grant Program</a></nav>
  <main><article><h1>Village of Grayslake Statement Regarding Lake County Circuit Court Hearing On November 6, 2026</h1>
  <p>Grayslake News &amp; Announcements</p><p>Posted on November 06, 2026</p>
  <p>Please see a press release from the Village of Grayslake <a href="/DocumentCenter/View/16310">here</a>.</p></article>
  <aside><h2>Related News</h2><p>Posted on October 29, 2026</p><a href="/DocumentCenter/View/16258/November-2026">November Village Newsletter Now Available!</a></aside></main></body></html>`
const RELEASE_URL = 'https://www.villageofgrayslake.com/DocumentCenter/View/16310'
const releaseHtml = `<html><body><article><h1>PRESS RELEASE</h1><p>At today's hearing, the Lake County Circuit Court heard arguments on the Village's motion to dismiss the lawsuit challenging the approval of the data center campus.</p></article></body></html>`

const asPost = (page, url = FINAL) => ({ kind: 'html', text: page.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), bytes: Buffer.from(page), finalUrl: url })

test('newsflash stub: the "here" link to a DocumentCenter file is found, not the nav links', () => {
  assert.equal(linkedDocument(asPost(stubPage), FINAL), RELEASE_URL)
})

test('newsflash stub: a full article is never replaced, even with a "here" link', () => {
  const long = stubPage.replace('Please see a press release', `${'The Village Board met and discussed many things. '.repeat(20)} Please see a press release`)
  assert.equal(linkedDocument(asPost(long), FINAL), null)
})

test('newsflash stub: no pointer link, no follow', () => {
  const noLink = stubPage.replace('<a href="/DocumentCenter/View/16310">here</a>', 'at Village Hall')
  assert.equal(linkedDocument(asPost(noLink), FINAL), null)
  const external = stubPage.replace('/DocumentCenter/View/16310', 'https://example.com/elsewhere')
  assert.equal(linkedDocument(asPost(external), FINAL), null, 'only DocumentCenter files are followed')
})

test('newsflash stub: fetchItem returns the press release, with the post kept as followedFrom and its date', async () => {
  const calls = []
  const ctx = { http: async url => { calls.push(url); return url === POST_URL ? html(stubPage, FINAL) : url === RELEASE_URL ? html(releaseHtml, RELEASE_URL) : { ok: false, status: 404, bytes: Buffer.alloc(0) } } }
  const doc = await newsflash.fetchItem(ctx, { key: 'k', url: POST_URL, title: 't' })
  assert.deepEqual(calls, [POST_URL, RELEASE_URL])
  assert.equal(doc.url, RELEASE_URL)
  assert.match(doc.text, /heard arguments on the Village's motion to dismiss/)
  assert.equal(doc.followedFrom.url, POST_URL)
  assert.match(doc.followedFrom.text, /Please see a press release/)
  assert.equal(newsflash.pageDate(doc), '2026-11-06', 'the post\u2019s "Posted on" date')
})

test('newsflash stub: an ordinary post is returned unchanged', async () => {
  const page = `<html><body><article><h1>Holiday Open House</h1><p>Posted on November 30, 2026</p><p>${'Join us at Village Hall for cocoa and crafts. '.repeat(20)}</p></article></body></html>`
  const ctx = { http: async () => html(page, POST_URL) }
  const doc = await newsflash.fetchItem(ctx, { key: 'k', url: POST_URL, title: 't' })
  assert.equal(doc.url, undefined)
  assert.equal(doc.followedFrom, undefined)
})

test('runner: a followed document is the item URL, tier lookup and snapshot target; the post is meta.followedFrom', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'store-'))
  mkdirSync(join(dir, '.git'))
  const store = openStore(dir)
  const fetcher = {
    name: 'nf', snapshot: 'always', sourceUrl: 'https://www.villageofgrayslake.com/',
    async discover() { return { candidates: [{ key: 'post-2071', url: POST_URL, title: 'Statement', published: '2026-11-06T17:00:00Z' }] } },
    async fetchItem() { return { kind: 'html', text: 'the Lake County Circuit Court heard arguments on the motion to dismiss the data center lawsuit', url: RELEASE_URL, followedFrom: { url: POST_URL, postedDate: '2026-11-06' } } },
    pageDate: doc => doc.followedFrom?.postedDate ?? null,
  }
  const captured = []
  const wb = { capture: async url => { captured.push(url); return { ok: true, snapshotUrl: `https://web.archive.org/web/20261106000000/${url}`, mode: 'test' } }, verify: async () => ({ verified: true, result: 'identical-text' }) }
  const run = await quietly(() => runFetchers({ fetchers: [fetcher], store, cfg: loadPipelineConfig(), registry: loadRegistry(), sources: {}, http: null, wayback: wb, now: new Date('2026-11-06T18:00:00Z') }))
  const p = run.fetchers.nf.items[0].path
  const item = store.readJson(p)
  assert.equal(item.url, RELEASE_URL)
  assert.equal(item.meta.followedFrom.url, POST_URL)
  assert.equal(item.published, '2026-11-06')
  // village-grayslake, or village-grayslake-statements once that registry
  // entry lists this document (PR #12): either way, tiered by the release URL.
  assert.match(item.registryId, /^village-grayslake/, 'tiered by the press release URL')
  assert.equal(item.tier, 1)
  assert.ok(captured.includes(RELEASE_URL), 'the press release is what gets archived')
})

// The real Nov 6 post as stored by the job, when the private store is on this
// machine. Skipped elsewhere (CI has no private store).
const REAL = 'C:/Users/Quentin/private-info/shadow/raw/29d21a9aee29fb6460982ba442139785f77eef764ad76c02a9b819e0d4b8547b.html'
test('newsflash stub: the stored Nov 6, 2026 post points to DocumentCenter/View/16310', { skip: !existsSync(REAL) && 'private store not on this machine' }, () => {
  const bytes = readFileSync(REAL)
  const text = 'Village of Grayslake Statement Regarding Lake County Circuit Court Hearing On November 6, 2026 Grayslake News & Announcements Posted on November 06, 2026 Please see a press release from the Village of Grayslake here.'
  assert.equal(linkedDocument({ kind: 'html', text, bytes }, FINAL), RELEASE_URL)
})
