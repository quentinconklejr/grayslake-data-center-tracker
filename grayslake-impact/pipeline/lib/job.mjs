/**
 * The scheduled job: one run of the whole pipeline.
 *
 *   1. take a lock (a second copy started while one runs exits at once; a
 *      lock older than job.lock_stale_minutes is from a crashed run)
 *   2. health: alert if no run has completed for job.health_alert_after_hours
 *   3. connectivity: if no check URL answers, record "offline" and stop; the
 *      next start catches up
 *   4. run every fetcher that is due. After sleep or time offline every
 *      overdue fetcher is due, and runs once: fetchers keep their own state
 *      (seen ids, cursors), so one run picks up everything missed
 *   5. Stage C on every stored item not yet processed
 *   6. PRs for ready drafts (dry run: title, body and diff written to
 *      reports/dry-run/<run>/), ntfy for Tier 1 drafts and health alerts.
 *      A PR whose body or added lines hold placeholder text is not opened
 *      (a guard failure, listed in report.held)
 *   7. commit and push the private store
 *
 * Everything with an outside effect (git, gh, ntfy, HTTP) is passed in, so
 * the whole job can be tested offline.
 */
import { runFetchers } from './runner.mjs'
import { fromShadow, processItems, writeStageC } from './stage-c.mjs'
import { buildPr, makeDiff, writeDryRun, ghCommandPreview, openLivePr } from './pr.mjs'
import { findPlaceholders, addedLines } from './guard.mjs'
import { log, takeWarnings } from './log.mjs'

const MIN = 60_000

export function dueFetchers(jobState, cadence, now) {
  return Object.entries(cadence).map(([name, minutes]) => {
    const last = jobState.fetchers?.[name] ? Date.parse(jobState.fetchers[name]) : null
    const elapsed = last == null ? Infinity : now.getTime() - last
    const due = elapsed >= minutes * MIN - 60_000   // a minute's slack for scheduler jitter
    const missed = last == null ? 0 : Math.max(0, Math.floor(elapsed / (minutes * MIN)) - 1)
    return { name, due, missed, lastRunAt: jobState.fetchers?.[name] ?? null }
  })
}

export function acquireLock(store, staleMinutes, now) {
  const held = store.readJson('state/job.lock')
  if (held && now.getTime() - Date.parse(held.startedAt) < staleMinutes * MIN) return { ok: false, holder: held }
  store.writeJson('state/job.lock', { pid: process.pid, startedAt: now.toISOString() })
  return { ok: true, tookOverStale: Boolean(held) }
}

export function releaseLock(store) {
  store.writeJson('state/job.lock', null)
}

export async function isOnline(urls, fetchImpl = fetch) {
  for (const u of urls) {
    try {
      const r = await fetchImpl(u, { method: 'HEAD', signal: AbortSignal.timeout(15_000) })
      if (r.status > 0) return true
    } catch { /* try the next */ }
  }
  return false
}

/** Runs an item may fail on because the model did not answer before it is given up on. */
export const MODEL_RETRIES = 3

/**
 * The catch-up notice: when the last completed run is more than
 * job.catch_up_notice_after_hours ago (default 2; the job runs every 30
 * minutes), say when the gap started and ended. Before this the only alert
 * came after 48 hours and gave an hour count, so a 9.5-day outage
 * (2026-11-20 to 2026-11-30) was reported as "228 hours" with no dates.
 * Times are shown in job.time_zone (default America/Chicago) and as ISO.
 */
export function catchUpNotice(lastSuccessAt, now, jcfg = {}) {
  if (!lastSuccessAt) return null
  const start = new Date(lastSuccessAt)
  const hours = (now.getTime() - start.getTime()) / 3_600_000
  const after = jcfg.catch_up_notice_after_hours ?? jcfg.health_alert_after_hours ?? 2
  if (!(hours > after)) return null
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: jcfg.time_zone ?? 'America/Chicago', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
  const span = hours >= 48 ? `${(hours / 24).toFixed(1)} days` : `${hours.toFixed(1)} hours`
  const text = `catch-up: no completed run from ${fmt.format(start)} to ${fmt.format(now)} (${span}; machine asleep or offline?). Catching up now.`
  return { text, start: start.toISOString(), end: now.toISOString(), hours: Math.round(hours * 10) / 10 }
}

/**
 * deps: { cfg, store, registry, sources, timelineEvents, actions, rubric, gcfg, provider,
 *         triage, flagCtx, http, wayback, fetchers (by name), notifier,
 *         run (cmd, args) → stdout, fetchImpl, liveFlag, now, pushStore }
 */
export async function runJob(deps) {
  const { cfg, store, now = new Date() } = deps
  const jcfg = cfg.job
  const runId = now.toISOString().replace(/[:.]/g, '-')
  const today = now.toISOString().slice(0, 10)
  const live = jcfg.live === true && deps.liveFlag === true
  const dryDir = `reports/dry-run/${runId}`
  const report = { runId, mode: live ? 'live' : 'dry-run', startedAt: now.toISOString(), alerts: [], prs: [], held: [], notifications: [] }

  const lock = acquireLock(store, jcfg.lock_stale_minutes ?? 180, now)
  if (!lock.ok) { report.skipped = `another run holds the lock since ${lock.holder.startedAt}`; return report }
  if (lock.tookOverStale) report.alerts.push('took over a stale lock: an earlier run did not finish')

  try {
    const state = store.readJson('state/job.json') ?? { fetchers: {}, runs: [] }
    const gap = catchUpNotice(state.lastSuccessAt, now, jcfg)
    if (gap) { report.alerts.push(gap.text); report.catchUp = gap }

    if (!(await isOnline(jcfg.connectivity_check ?? [], deps.fetchImpl))) {
      state.lastOfflineAt = now.toISOString()
      store.writeJson('state/job.json', state)
      report.offline = true
      return report
    }

    // --- fetch ------------------------------------------------------------------------
    const due = dueFetchers(state, jcfg.cadence_minutes, now)
    report.due = due
    const toRun = due.filter(d => d.due && deps.fetchers[d.name]).map(d => deps.fetchers[d.name])
    if (toRun.length) {
      const run = await runFetchers({ fetchers: toRun, store, cfg, registry: deps.registry, sources: deps.sources, http: deps.http, wayback: deps.wayback, now, snapshots: Boolean(deps.wayback) })
      for (const f of toRun) state.fetchers[f.name] = now.toISOString()
      report.fetch = Object.fromEntries(Object.entries(run.fetchers).map(([n, s]) => [n, { new: s.new ?? 0, error: s.error ?? null }]))
      for (const s of Object.values(run.fetchers)) if (s.healthAlert) report.alerts.push(s.healthAlert)
    }

    // --- Stage C on unprocessed items ----------------------------------------------------
    const pending = []
    for (const rel of listItems(store)) {
      const it = store.readJson(rel)
      if (it.stageC) continue
      it._path = rel
      pending.push(it)
    }
    let drafts = []
    if (pending.length) {
      const result = await processItems(pending.map(it => fromShadow(it, { registry: deps.registry, store })), {
        cfg, rubric: deps.rubric, gcfg: deps.gcfg, provider: deps.provider, triage: deps.triage, flagCtx: deps.flagCtx,
        sources: deps.sources, timelineEvents: deps.timelineEvents, actions: deps.actions ?? [], runId, today, maxChunks: 8, onProgress: m => log.info(m),
      })
      report.stageC = writeStageC(store, `shadow/stage-c/${runId}`, runId, result, { model: deps.provider.model })
      delete report.stageC.filteredItems
      // An item the model could not read stays pending and is retried next
      // run; after MODEL_RETRIES failed runs it is given up on, by name.
      const failed = new Map((result.modelFailed ?? []).map(m => [m.id, m]))
      const gaveUp = []
      for (const it of pending) {
        const fresh = store.readJson(it._path)
        const mf = failed.get(fresh.id)
        if (mf) {
          fresh.modelFailures = (fresh.modelFailures ?? 0) + 1
          if (fresh.modelFailures >= MODEL_RETRIES) { fresh.stageC = { runId, gaveUp: `the model did not answer on ${fresh.modelFailures} runs: ${mf.error}` }; gaveUp.push(fresh) }
        } else fresh.stageC = { runId }
        store.writeJson(it._path, fresh)
      }
      if (failed.size) report.alerts.push(`the model did not answer for ${failed.size} item(s) (${[...failed.values()][0].error}); left pending, retried next run`)
      for (const g of gaveUp) report.alerts.push(`gave up on ${g.title} (${g.url}) after ${g.modelFailures} runs: the model did not answer; read it by hand`)
      drafts = result.drafts
    }

    // --- PRs and notifications --------------------------------------------------------
    // Placeholder text in the body or the added lines is a guard failure: no PR.
    const ready = []
    for (const d of drafts.filter(x => x.status === 'ready')) {
      const pr = buildPr(d, { today })
      const diff = makeDiff(d, jcfg.site_repo.data_dir)
      const placeholders = findPlaceholders(`${pr.title}\n${pr.body}\n${addedLines(diff)}`)
      if (placeholders.length) {
        Object.assign(d, { status: 'invalid', guard: 'fail', placeholders })
        report.held.push({ item: d.itemId, title: pr.title, reason: 'placeholder text (guard failure)', values: placeholders.map(p => p.value) })
        continue
      }
      ready.push({ d, pr, diff })
    }
    if (ready.length > (jcfg.max_prs_per_run ?? 5)) report.alerts.push(`${ready.length} drafts ready; only ${jcfg.max_prs_per_run} PRs opened this run, the rest next run`)
    for (const [i, { d, pr, diff }] of ready.slice(0, jcfg.max_prs_per_run ?? 5).entries()) {
      let url
      if (live) {
        url = (await openLivePr(d, pr, { jcfg, liveFlag: deps.liveFlag, run: deps.run })).url
      } else {
        const base = writeDryRun(store, dryDir, i + 1, pr, diff, ghCommandPreview(pr, jcfg))
        // In a dry run the link is the PR file in the private repo, which the
        // job pushes at the end of the run (readable in the GitHub app).
        url = cfg.notify?.ntfy?.dry_run_link_base ? `${cfg.notify.ntfy.dry_run_link_base}${base}.md` : `(dry run) ${store.path(base + '.md')}`
      }
      report.prs.push({ branch: pr.branch, title: pr.title, tier: d.effectiveTier, url })
      const n = await deps.notifier.draftReady(d, url)
      report.notifications.push({ kind: 'draft', tier: d.effectiveTier, ...n })
    }
    for (const a of report.alerts) report.notifications.push({ kind: 'health', ...(await deps.notifier.health(a)) })

    state.lastSuccessAt = now.toISOString()
    state.runs = [...(state.runs ?? []).slice(-49), { runId, at: now.toISOString(), mode: report.mode, prs: report.prs.length, alerts: report.alerts.length }]
    store.writeJson('state/job.json', state)
    report.warnings = takeWarnings()
    store.writeJson(`logs/job/${runId}.json`, report)

    // --- private store -------------------------------------------------------------------
    if (deps.pushStore) report.push = await pushStore(store, deps.run, runId)
    return report
  } finally {
    releaseLock(store)
  }
}

function listItems(store) {
  const out = []
  for (const day of store.list('shadow/items')) {
    for (const fetcher of store.list(`shadow/items/${day}`)) {
      for (const f of store.list(`shadow/items/${day}/${fetcher}`)) if (f.endsWith('.json')) out.push(`shadow/items/${day}/${fetcher}/${f}`)
    }
  }
  return out
}

/** Commits and pushes the private store. Fast-forward only; never forced. */
export async function pushStore(store, run, runId) {
  try {
    await run('git', ['-C', store.root, 'add', '-A'])
    const status = String(await run('git', ['-C', store.root, 'status', '--porcelain']) ?? '')
    if (!status.trim()) return { ok: true, note: 'nothing to commit' }
    await run('git', ['-C', store.root, 'commit', '-m', `job ${runId}`])
    await run('git', ['-C', store.root, 'push', 'origin', 'HEAD:main'])
    return { ok: true }
  } catch (e) {
    log.warn(`private store push failed: ${e.message}`)
    return { ok: false, error: e.message }
  }
}
