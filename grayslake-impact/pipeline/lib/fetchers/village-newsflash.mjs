/**
 * Village of Grayslake News Flash RSS (press releases, notices,
 * newsletters). Each entry links to a News Flash page or straight to a
 * DocumentCenter file; the linked document is fetched.
 */
import { parseXml, parseHtml, fetchDocument, isoFromAny, pagePostedDate, StructureError } from './common.mjs'

export const FEED = 'https://www.villageofgrayslake.com/RSSFeed.aspx?ModID=1&CID=All-newsflash.xml'

export function parseRss(xml) {
  const doc = parseXml(xml)
  if (!doc.querySelector('rss > channel')) throw new StructureError('not an RSS 2.0 document')
  return [...doc.querySelectorAll('channel > item')].map(it => {
    const t = sel => it.querySelector(sel)?.textContent?.trim() ?? null
    return { title: t('title'), link: t('link'), guid: t('guid'), pubDate: t('pubDate'), description: t('description') }
  })
}

export default {
  name: 'village-newsflash',
  sourceUrl: FEED,
  snapshot: 'always',

  async discover(ctx) {
    const res = await ctx.http(FEED)
    if (!res.ok) throw new Error(`HTTP ${res.status}${res.error ? ' ' + res.error : ''} for ${FEED}`)
    const items = parseRss(res.bytes.toString('utf8'))
    return {
      candidates: items.filter(i => i.link).map(i => ({
        key: i.guid ?? i.link,
        url: i.link,
        title: i.title,
        published: isoFromAny(i.pubDate),
        meta: { feedDescription: i.description },
      })),
    }
  },

  async fetchItem(ctx, cand) {
    const post = await fetchDocument(ctx, cand.url)
    const link = post.kind === 'html' ? linkedDocument(post, post.finalUrl ?? cand.url) : null
    if (!link) return post
    // The post is a stub that points at the real document: fetch that and make
    // it the item, so the press release is the source, not the one-line post.
    const doc = await fetchDocument(ctx, link)
    return {
      ...doc,
      url: link,
      followedFrom: { url: cand.url, finalUrl: post.finalUrl ?? cand.url, postedDate: pagePostedDate(post), text: stubText(post) },
    }
  },

  // The feed's pubDate is not the posting date: on Oct. 7, 2026 it dated
  // three items Sept. 17 whose pages said "Posted on" Oct. 2 to 6. The page's
  // own date wins (runner.mjs). A followed press release keeps the post's
  // "Posted on" date; a PDF linked straight from the feed has none, and the
  // feed date stays.
  pageDate: doc => doc?.followedFrom?.postedDate ?? pagePostedDate(doc),
}

/** The post's own text, before the "Related News" list. */
function stubText(post) {
  return String(post?.text ?? '').split(/\bRelated News\b/)[0].trim()
}

/**
 * The document a stub News Flash post points to, or null.
 *
 * Since Nov. 2026 the Village posts press releases as a one-line News Flash
 * item ("Please see a press release from the Village of Grayslake here.")
 * whose "here" links to a DocumentCenter PDF. The pipeline used to read only
 * the post: the Nov 6 court-hearing statement was dropped as "local terms
 * only", and the Nov 23 permit draft was written from the headline.
 *
 * A post counts as a stub when its own text is short (under 600 characters)
 * and says it points elsewhere. The link is an anchor whose text is "here"
 * (or "click here", "read more", "press release", "statement") and whose
 * href is a DocumentCenter file. A full article is never replaced.
 */
export function linkedDocument(post, baseUrl) {
  const own = stubText(post)
  if (own.length >= 600) return null
  if (!/\b(press release|statement|see|click|here|read)\b/i.test(own)) return null
  if (!post.bytes) return null
  const doc = parseHtml(post.bytes.toString('utf8'), baseUrl)
  const anchors = [...doc.querySelectorAll('a[href]')].filter(a => /\/DocumentCenter\/View\/\d+/i.test(a.getAttribute('href')))
  const pointer = /^(click\s+)?here\.?$|^read\s+(it|more|the\s+(press\s+release|statement))(\s+here)?\.?$|^(the\s+)?(press\s+release|statement)$/i
  const hit = anchors.find(a => pointer.test(a.textContent.trim()))
  return hit ? new URL(hit.getAttribute('href'), baseUrl).href : null
}
