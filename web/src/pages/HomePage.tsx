import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { ClosingCtaSection } from '../sections/ClosingCtaSection'
import { FeatureCardsSection } from '../sections/FeatureCardsSection'
import { HeroSection } from '../sections/HeroSection'
import { IntroSection } from '../sections/IntroSection'
import { SolutionsSection } from '../sections/SolutionsSection'
import { StatsSection } from '../sections/StatsSection'
import { ValuesSection } from '../sections/ValuesSection'

export function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <HeroSection />
        <IntroSection />
        <StatsSection />
        <SolutionsSection />
        <ValuesSection />
        <FeatureCardsSection />
        <ClosingCtaSection />
      </main>
      <Footer />
    </>
  )
}
