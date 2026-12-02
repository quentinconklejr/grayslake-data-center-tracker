import SourceCitation from '../ui/SourceCitation'
import SiteLocation from './SiteLocation'
import { recordsTotals } from '../../data/records'

/**
 * Short answers to the questions people search for, above the longer
 * accordion. Headings use the wording of real searches. Each answer restates
 * something the site already cites: nothing here is new reporting. What no
 * source confirms is said to be "not confirmed as of Dec 1, 2026".
 *
 * Party statements stay attributed: the Village is a defendant in the
 * lawsuit, so its account of the court schedule is "according to the
 * Village". No FAQ structured data: two answers rest on what is not
 * confirmed, so not every answer is a verified fact.
 */
const AS_OF = 'not confirmed as of Dec 1, 2026'
const num = n => n.toLocaleString('en-US')

export default function QuickAnswers() {
  const p = 'text-base font-sans text-ink-700 leading-relaxed'
  const h = 'text-xl font-display text-ink-900 leading-snug mb-1.5'
  return (
    <section aria-labelledby="quick-answers" className="border-b border-rule pb-8">
      <h2 id="quick-answers" className="text-2xl sm:text-3xl font-display text-ink-900 tracking-tight mb-5">
        Quick answers
      </h2>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h3 className={h}>Where is the Grayslake data center located?</h3>
          <SiteLocation className={p} />
        </div>

        <div>
          <h3 className={h}>What is Phase 1?</h3>
          <p className={p}>
            No document this site has read defines Phase 1&rsquo;s boundaries or building count; that
            is {AS_OF}. The ordinances name a separate &ldquo;T5@CHICAGO IV Phase 2&rdquo; property.
            The Daily Herald reported site preparation on the first phase near Alleghany Road
            <SourceCitation sourceKey="dailyherald_jul2026" />
            <SourceCitation sourceKey="dailyherald2026" />, and T5 projects its first building at
            60 MW of IT capacity, online in the fourth quarter of 2027
            <SourceCitation sourceKey="dcd2026" />.
          </p>
        </div>

        <div>
          <h3 className={h}>How many buildings are approved?</h3>
          <p className={p}>
            The ordinances set no building count. They cap building floor area, about{' '}
            {num(recordsTotals.floorArea.value)} sq ft across the five ordinances, and allow the number
            of buildings to change within that cap. The master site plan shows 18 buildings
            <SourceCitation sourceKey="t5RecordsPacket2026" />.
          </p>
        </div>

        <div>
          <h3 className={h}>Has construction started?</h3>
          <p className={p}>
            Site work has. A Daily Herald photograph shows T5 site work in October 2025, and in July
            2026 the Village confirmed a foundation permit for the first building
            <SourceCitation sourceKey="dailyherald_jul2026" />. The Village&rsquo;s first building permit
            was reported on September 1, 2026<SourceCitation sourceKey="dailyherald_sep2026" />
            <SourceCitation sourceKey="scannerPermit2026" />, and on November 23, 2026 announced a
            building permit for the second facility
            <SourceCitation sourceKey="villagePressRelease1123_2026" />.
          </p>
        </div>

        <div>
          <h3 className={h}>What is the status of the lawsuit?</h3>
          <p className={p}>
            Residents and a community group sued the Village, T5 and Alter Asset Management on July
            31, 2026 (Case No. 2026CH00000171)<SourceCitation sourceKey="complaint2026" />. According
            to the Village, the court heard arguments on the Village&rsquo;s motion to dismiss on
            November 6, 2026, and the judge will issue a written ruling by December 30
            <SourceCitation sourceKey="villagePressRelease1106_2026" />. A ruling on any count is{' '}
            {AS_OF}.
          </p>
        </div>

        <div>
          <h3 className={h}>When is the next court date?</h3>
          <p className={p}>
            A hearing date after November 6, 2026 is {AS_OF}. According to the Village, the judge
            will issue a written ruling on the motion to dismiss by December 30, 2026
            <SourceCitation sourceKey="villagePressRelease1106_2026" />.
          </p>
        </div>
      </div>
    </section>
  )
}
