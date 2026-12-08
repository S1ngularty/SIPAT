import { solutionSteps, solutionsContent } from '../content'
import { Reveal } from '@/shared/components/ui/Reveal'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import './SolutionsSection.css'

export function SolutionsSection() {
  return (
    <section className="section solutions" id="solutions">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={solutionsContent.eyebrow}
            title={solutionsContent.title}
            description={solutionsContent.description}
          />
        </Reveal>

        <ol className="solutions__list">
          {solutionSteps.map((step, index) => (
            <li className="solutions__item" key={step.id}>
              <Reveal>
                <article
                  className={`solution-step ${
                    index % 2 === 1 ? 'solution-step--reverse' : ''
                  }`.trim()}
                >
                  <figure className="solution-step__media">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      width={1200}
                      height={900}
                      loading="lazy"
                    />
                  </figure>
                  <div className="solution-step__body">
                    <p className="solution-step__label">{step.label}</p>
                    <h3 className="solution-step__title">{step.title}</h3>
                    <p className="solution-step__description">
                      {step.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
