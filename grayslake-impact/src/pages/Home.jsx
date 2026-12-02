import { Link } from 'react-router-dom'
import PageTitle from '../components/ui/PageTitle'
import { pageMeta } from '../data/pageMeta'
import AnimatedNumber from '../components/ui/AnimatedNumber'
import SiteMap from '../components/map/SiteMap'
import UpdatesSignup from '../components/ui/UpdatesSignup'
import ParcelTable from '../components/map/ParcelTable'
import Container from '../components/layout/Container'
import { PARCELS_DATA } from '../data/parcels'
import { FootnoteProvider, FootnoteList } from '../components/ui/FootnoteContext'
import { projections } from '../data/projections'
import { LAST_UPDATED } from '../data/siteConfig'
import { recordsTotals, recordsPackets } from '../data/records'
import SiteLocation from '../components/records/SiteLocation'

const { project } = projections
const recordsPacket = recordsPackets['t5-2024-2025']

/*
 * Five secondary figures rendered as a records grid below the two hero
 * numbers. Kept in this order deliberately: capacity numbers first (the
 * three GW/MW figures cluster naturally), then timeline, then acreage.
 * Every value/note string is passed through unchanged.
 */
const SECONDARY_STATS = [
  { label: 'IT Capacity',    numValue: project.totalCapacityMW, suffix: ' MW', note: 'Leasable at full buildout' },
  { label: 'Secured Power',  numValue: project.securedPowerMW,  suffix: ' MW', note: 'Utility-contracted capacity' },
  { label: 'ComEd Capacity', value: `${project.comEdCapacityGW} GW`,           note: 'Secured from ComEd, per T5 CEO' },
  { label: 'Phase 1 Online', value: project.firstBuildingOnline,               note: 'Under construction now' },
  // A plain string, not AnimatedNumber: the counter's formatter rounds, and
  // rounding 473.5 to 474 would misstate a figure the records section shows
  // the arithmetic for.
  { label: 'Approved Max',   value: `${project.totalAcres} ac`,               note: 'Across five ordinances' },
]

/*
 * One card treatment for every figure on the page: a hairline box, the
 * label, the value at one size, and its note directly beneath. Shared so the
 * record figures, the key figures and the project figures stay the same size.
 */
const CARD = 'border border-rule-strong px-4 py-3'
const CARD_LABEL = 'text-xs font-sans font-semibold text-ink-600'
const CARD_VALUE = 'mt-1 text-2xl lg:text-[1.75rem] font-display text-ink-900 leading-tight tracking-tight'
const CARD_NOTE = 'mt-2 text-sm font-sans text-ink-700 leading-snug'

export default function Home() {
  return (
    <FootnoteProvider>
      <Container size="wide" className="pt-5 sm:pt-7 space-y-8 sm:space-y-10">
        <PageTitle
          title={pageMeta['/'].title}
          description={pageMeta['/'].description}
          ogImage={pageMeta['/'].ogImage}
        />

        {/* ── Hero ─────────────────────────────────────────────────────
            One h1, one plain sentence saying where the site is, the
            ordinance wording as a citation line, then the verified-line
            and the map link on one row. The h1 measure is wide enough
            for three lines on a desktop screen, so the figures below sit
            higher. The verified-line stays in the data face so the date
            reads as a stamp, not as prose. */}
        <header className="max-w-5xl">
          <h1 className="text-4xl sm:text-5xl font-display text-ink-900 leading-[1.02] tracking-[-0.02em]">
            T5 @ Chicago IV is an approved hyperscale data center under construction in Grayslake, Illinois.
          </h1>
          <SiteLocation className="mt-3 text-lg sm:text-xl font-sans text-ink-700 leading-snug max-w-3xl" />
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
            <Link to="/map" className="inline-flex items-center gap-2 text-base font-sans font-semibold text-accent hover:text-accent-hover min-h-[44px]">
              See the site on the parcel map
              <span aria-hidden="true">→</span>
            </Link>
            <p className="text-2xs font-mono text-ink-500">
              Every claim linked to its source &middot; Last updated {LAST_UPDATED}
            </p>
          </div>
        </header>


        {/* ── The approved records ─────────────────────────────────────
            The most important primary source on the site, so it sits
            directly under the hero. Calm on purpose: a rule, three
            figures and a link, in the same records grammar as the
            figures below it. No banner, no alert colour, nothing about
            the signature gap — that belongs on the ordinance pages,
            where the reader has the document in front of them. */}
        <section aria-labelledby="records-block" className="border-t border-rule pt-5 sm:pt-6">
          <h2 id="records-block" className="text-2xl sm:text-3xl font-display text-ink-900 tracking-tight leading-tight">
            Read the approved ordinances and site plans
          </h2>
          <p className="mt-1.5 text-base font-sans text-ink-700 leading-relaxed max-w-2xl">
            The five Village ordinances that approved this campus, the agreements attached to them
            and the site plans, published in full. Every figure links to the page it came from.
          </p>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className={CARD}>
              <dt className={CARD_LABEL}>Land approved</dt>
              <dd className={CARD_VALUE}>
                about {recordsTotals.acres.value} acres
              </dd>
            </div>
            <div className={CARD}>
              <dt className={CARD_LABEL}>Floor area allowed</dt>
              <dd className={CARD_VALUE}>
                up to {(recordsTotals.floorArea.value / 1_000_000).toFixed(2)} million sq ft
              </dd>
            </div>
            <div className={CARD}>
              <dt className={CARD_LABEL}>Ordinances passed</dt>
              <dd className={CARD_VALUE}>
                {recordsTotals.ordinances.value}, none opposed
              </dd>
            </div>
          </dl>
          <p className="mt-2">
            <Link to="/records/t5" className="inline-flex items-center gap-2 text-base font-sans font-semibold text-accent hover:text-accent-hover min-h-[44px]">
              The {recordsPacket.pages}-page records packet
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>

        {/* ── Key figures ──────────────────────────────────────────────
            Jobs and investment sit in one row of boxed cards, with every
            figure at the same size as the record figures above, so no
            single number dominates. Each caveat stays directly under its
            own figure, inside its card.

            The investment card is the most editorially sensitive block on
            the site: $8.5B and $18B are two different people making two
            different claims, not a range anyone calculated. The two
            figures sit side by side at equal size at every width, under a
            label that says so, divided by a visible rule-strong line (not
            a hairline) so they never read as one continuous stat. Copy
            is untouched: the paragraph beneath is the same sentence the
            old design carried, with speaker names intact. */}
        <section aria-label="Key figures" className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
          <div aria-labelledby="jobs-figure" role="group" className={`${CARD} flex flex-col`}>
            <p id="jobs-figure" className={CARD_LABEL}>
              Permanent jobs (estimated max)
            </p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 leading-tight">
              <span className="text-base font-sans text-ink-600">up to</span>
              <AnimatedNumber
                value={1680}
                duration={0.8}
                className="text-2xl lg:text-[1.75rem] font-display text-ink-900 leading-tight tracking-tight"
              />
            </p>
            <p className={CARD_NOTE}>
              Village FAQ estimate, conditional on all 10 million sq ft being built. Excludes construction jobs. Grayslake Mayor Elizabeth Davies cited 1,500 (Oct. 2025); T5 chief executive Pete Marin cited &ldquo;over 1,600&rdquo; (Jul. 2026).
            </p>
            <p className="mt-auto pt-2">
              <Link to="/project#jobs" className="inline-flex items-center min-h-[44px] text-sm font-sans font-semibold text-accent hover:text-accent-hover">
                Full range on The Project →
              </Link>
            </p>
          </div>

          <div aria-labelledby="investment-figure" role="group" className={`${CARD} lg:col-span-2 flex flex-col`}>
            <p id="investment-figure" className={CARD_LABEL}>
              Total estimated investment
            </p>
            <p className="mt-1 text-sm font-sans font-semibold text-ink-900">
              Two separate estimates from two sources. Not a range.
            </p>
            <div className="mt-2 grid grid-cols-2">
              <div className="pr-4">
                <p className="text-2xl lg:text-[1.75rem] font-display text-ink-900 leading-tight tracking-tight">
                  $8.5B
                </p>
                <p className="mt-1 text-sm font-sans font-semibold text-ink-600">
                  Grayslake&rsquo;s mayor
                </p>
              </div>
              <div className="pl-4 border-l-2 border-rule-strong">
                <p className="text-2xl lg:text-[1.75rem] font-display text-ink-900 leading-tight tracking-tight">
                  $18B
                </p>
                <p className="mt-1 text-sm font-sans font-semibold text-ink-600">
                  T5&rsquo;s chief executive
                </p>
              </div>
            </div>
            <p className={CARD_NOTE}>
              Two estimates, not a range. Grayslake&rsquo;s mayor said $8.5B; T5&rsquo;s chief executive said up to $18B. Nobody has published a figure in between, and no independent valuation exists.
            </p>
            <p className="mt-auto pt-2">
              <Link to="/project#tax" className="inline-flex items-center min-h-[44px] text-sm font-sans font-semibold text-accent hover:text-accent-hover">
                Fiscal range on The Project →
              </Link>
            </p>
          </div>
        </section>

        {/* Five boxed figures on wide screens, three then two on tablets,
            two per row on phones. Every note string is passed through
            unchanged from SECONDARY_STATS.

            From sm up the columns are sized to their content (auto
            tracks), not split equally: "Secured from ComEd, per T5 CEO"
            needs about 211px on one line, more than a fifth of the row
            leaves it, while the other captions need less. Auto tracks give
            it that room and only wrap when the screen is too narrow for
            every caption on one line. auto-rows-fr keeps every card the
            same height across rows, so a caption that does wrap (always
            on phones) never makes one card look short; captions start on
            the same line in every card because every value is one line.
            min-w-0 stops a long caption pushing the grid wider than the
            page. */}
        <section aria-label="Project figures">
          <dl className="grid grid-cols-2 sm:grid-cols-[repeat(3,auto)] lg:grid-cols-[repeat(5,auto)] auto-rows-fr gap-3 sm:gap-4">
            {SECONDARY_STATS.map(({ label, numValue, suffix = '', value, note }) => (
              <div key={label} className={`${CARD} min-w-0`}>
                <dt className={CARD_LABEL}>
                  {label}
                </dt>
                <dd className={CARD_VALUE}>
                  {numValue != null ? <AnimatedNumber value={numValue} suffix={suffix} /> : value}
                </dd>
                <dd className="mt-1 text-xs font-sans text-ink-600 leading-snug">{note}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Land ownership / map / parcels ────────────────────────────
            The eyebrow-mono LAND OWNERSHIP kicker is gone. The heading
            and caption stand on their own. Copy is unchanged; the map
            chrome and parcel-table chrome are refactored in their own
            commits. */}
        <section aria-labelledby="land-ownership" className="space-y-4">
          <div className="max-w-3xl">
            <h2 id="land-ownership" className="text-2xl sm:text-3xl font-display text-ink-900 tracking-tight leading-tight">
              Land Recorded to T5
            </h2>
            <p className="mt-1.5 text-base font-sans text-ink-700 leading-relaxed">
              287.8 acres across 57 parcels in Grayslake, IL. The approved campus is larger, about 473.5 acres across five ordinances, and is not mapped.
            </p>
          </div>
          <SiteMap showCaption={false} />
          <ParcelTable parcels={PARCELS_DATA} />
        </section>

        <UpdatesSignup />

        <FootnoteList />
      </Container>
    </FootnoteProvider>
  )
}
