import { heroContent } from '../content'
import { Button } from '@/shared/components/ui/Button'
import './HeroSection.css'

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="eyebrow">{heroContent.eyebrow}</p>
          <h1 className="hero__title">{heroContent.title}</h1>
          <p className="hero__description">{heroContent.description}</p>
          <div className="hero__actions">
            <Button href={heroContent.primaryCta.href} withArrow>
              {heroContent.primaryCta.label}
            </Button>
            <Button
              href={heroContent.secondaryCta.href}
              variant="text"
              withArrow
            >
              {heroContent.secondaryCta.label}
            </Button>
          </div>
          <p className="hero__note">{heroContent.note}</p>
        </div>

        <figure className="hero__media">
          <img
            src={heroContent.image}
            alt={heroContent.imageAlt}
            width={1200}
            height={1500}
            fetchPriority="high"
          />
        </figure>
      </div>
    </section>
  )
}
