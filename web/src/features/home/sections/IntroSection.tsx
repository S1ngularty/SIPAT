import { introContent } from '../content'
import { Button } from '@/shared/components/ui/Button'
import { Reveal } from '@/shared/components/ui/Reveal'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import './IntroSection.css'

export function IntroSection() {
  return (
    <section className="section intro" id="product">
      <div className="container intro__inner">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow={introContent.eyebrow}
            title={introContent.title}
            description={introContent.description}
          />
        </Reveal>

        <Reveal delay={100}>
          <div className="intro__actions">
            <Button href={introContent.cta.href} withArrow>
              {introContent.cta.label}
            </Button>
          </div>
        </Reveal>

        <Reveal className="intro__media-wrap" delay={150}>
          <figure className="intro__media">
            <img
              src={introContent.image}
              alt={introContent.imageAlt}
              width={1600}
              height={900}
              loading="lazy"
            />
          </figure>
        </Reveal>
      </div>
    </section>
  )
}
