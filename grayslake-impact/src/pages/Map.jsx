import PageTitle from '../components/ui/PageTitle'
import Container from '../components/layout/Container'
import { pageMeta } from '../data/pageMeta'
import SiteMap from '../components/map/SiteMap'
import ParcelTable from '../components/map/ParcelTable'
import { PARCELS_DATA } from '../data/parcels'
import { FootnoteProvider, FootnoteList } from '../components/ui/FootnoteContext'
import { LAST_UPDATED } from '../data/siteConfig'
import SiteLocation from '../components/records/SiteLocation'

export default function MapPage() {
  return (
    <FootnoteProvider>
      <Container size="map" className="pt-6 sm:pt-8 pb-12 sm:pb-16 space-y-8">
        <PageTitle
          title={pageMeta['/map'].title}
          description={pageMeta['/map'].description}
          ogImage={pageMeta['/map'].ogImage}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-display italic text-ink-500 tracking-wide mb-2">
            GIS Parcel Layer
          </p>
          <h1 className="text-4xl sm:text-5xl font-display text-ink-900 tracking-tight leading-[1.05] mb-3">
            Land Ownership Map &amp; Parcel Directory
          </h1>
          <p className="text-base font-sans text-ink-700 leading-relaxed">
            Interactive satellite map and searchable tax directory displaying the 57 recorded Lake County tax parcels associated with T5 Data Centers in Grayslake, Illinois.
          </p>
          <SiteLocation className="text-base font-sans text-ink-700 leading-relaxed mt-2" />
          <p className="text-2xs font-mono text-ink-500 mt-2">
            Last updated {LAST_UPDATED}
          </p>
        </header>

        <SiteMap aside={<ParcelTable parcels={PARCELS_DATA} headingLevel={2} stacked />} />

        <FootnoteList />
      </Container>
    </FootnoteProvider>
  )
}
