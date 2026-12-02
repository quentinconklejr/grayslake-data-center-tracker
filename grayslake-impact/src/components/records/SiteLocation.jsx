import { pageLink } from '../../data/records'

/**
 * Where the campus is: one plain sentence, then the ordinances' own words as
 * a short citation line. Shared by Home, Map and the Questions page so the
 * three can never drift apart.
 *
 * Every quoted phrase is copied from the hosted ordinance PDFs (pdftotext,
 * checked Dec 1, 2026). The Alleghany Road phrase is upper case because the
 * legal description is printed in capitals. Page numbers are packet pages,
 * as on the records pages.
 */
const CITES = {
  cornerstone: { file: 'ord-2024-0-37', page: 1, label: 'Ordinance 2024-0-37, packet p. 1' },
  phase2:      { file: 'ord-2024-0-38', page: 60, label: 'Ordinance 2024-0-38, packet p. 60' },
  alleghany:   { file: 'ord-2024-0-37', page: 6, label: 'Ordinance 2024-0-37, packet p. 6' },
}

function Cite({ c }) {
  return (
    <a
      href={pageLink(c.file, c.page)}
      target="_blank"
      rel="noopener noreferrer"
      className="whitespace-nowrap text-accent hover:text-accent-hover underline underline-offset-4 decoration-accent"
    >
      ({c.label})
    </a>
  )
}

/**
 * `className` styles the plain sentence; `citeClassName` the citation line
 * under it. The citation line defaults to one step smaller than body text.
 */
export default function SiteLocation({
  className = '',
  citeClassName = 'mt-1.5 text-sm font-sans text-ink-600 leading-relaxed',
}) {
  return (
    <>
      <p className={className}>
        The campus is on the Cornerstone Property and the Phase 2 property, farm fields near
        Illinois Route 83, Peterson Road and Alleghany Road.
      </p>
      <p className={citeClassName}>
        <span className="font-semibold text-ink-700">In the ordinances&rsquo; words:</span>{' '}
        &ldquo;Generally Located Along Illinois Route 83 and Peterson Road&rdquo;{' '}
        <Cite c={CITES.cornerstone} />; &ldquo;generally located west of Illinois Route 83 on
        Peterson Road&rdquo; <Cite c={CITES.phase2} />; the Cornerstone legal description follows
        the &ldquo;EAST LINE OF ALLEGHANY ROAD&rdquo; <Cite c={CITES.alleghany} />.
      </p>
    </>
  )
}
