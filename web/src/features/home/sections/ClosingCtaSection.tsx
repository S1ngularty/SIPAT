import { closingCtaContent } from '../content'
import { Button } from '@/shared/components/ui/Button'
import { Reveal } from '@/shared/components/ui/Reveal'
import './ClosingCtaSection.css'

export function ClosingCtaSection() {
  return (
    <section className="closing" id="get-started">
      <div className="container closing__inner">
        <Reveal className="closing__content">
          <p className="eyebrow">{closingCtaContent.eyebrow}</p>
          <h2 className="closing__title">{closingCtaContent.title}</h2>
          <p className="closing__description">
            {closingCtaContent.description}
          </p>
          <div className="closing__actions">
            <Button href={closingCtaContent.cta.href} variant="light" withArrow>
              {closingCtaContent.cta.label}
            </Button>
          </div>
          <p className="closing__note">{closingCtaContent.note}</p>
        </Reveal>
      </div>
    </section>
  )
}
