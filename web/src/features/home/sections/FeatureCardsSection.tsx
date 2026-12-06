import { features, featuresContent } from '../content'
import { Reveal } from '@/shared/components/ui/Reveal'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import './FeatureCardsSection.css'

export function FeatureCardsSection() {
  return (
    <section className="section features" id="features">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={featuresContent.eyebrow}
            title={featuresContent.title}
            description={featuresContent.description}
          />
        </Reveal>

        <ul className="features__grid">
          {features.map((feature, index) => (
            <li className="features__item" key={feature.title}>
              <Reveal delay={index * 80}>
                <article className="feature">
                  <figure className="feature__media">
                    <img
                      src={feature.image}
                      alt={feature.imageAlt}
                      width={1200}
                      height={900}
                      loading="lazy"
                    />
                  </figure>
                  <h3 className="feature__title">{feature.title}</h3>
                  <p className="feature__description">{feature.description}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
