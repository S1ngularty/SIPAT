import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { values, valuesContent } from '../content'
import { Reveal } from '@/shared/components/ui/Reveal'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import './ValuesSection.css'

export function ValuesSection() {
  const [activeId, setActiveId] = useState(values[0].id)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const activeValue = values.find((value) => value.id === activeId) ?? values[0]

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const lastIndex = values.length - 1
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = index === lastIndex ? 0 : index + 1
    } else if (event.key === 'ArrowLeft') {
      nextIndex = index === 0 ? lastIndex : index - 1
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = lastIndex
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()
    setActiveId(values[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section className="section section--dark values" id="approach">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={valuesContent.eyebrow}
            title={valuesContent.title}
            description={valuesContent.description}
          />
        </Reveal>

        <Reveal delay={100}>
          <div
            className="values__tabs"
            role="tablist"
            aria-label="Our principles"
          >
            {values.map((value, index) => (
              <button
                key={value.id}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`value-tab-${value.id}`}
                className={`values__tab ${
                  value.id === activeValue.id ? 'is-active' : ''
                }`.trim()}
                aria-selected={value.id === activeValue.id}
                aria-controls={`value-panel-${value.id}`}
                tabIndex={value.id === activeValue.id ? 0 : -1}
                onClick={() => setActiveId(value.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {value.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="values__panels">
          {values.map((value) => (
            <div
              key={value.id}
              className="values__panel"
              role="tabpanel"
              id={`value-panel-${value.id}`}
              aria-labelledby={`value-tab-${value.id}`}
              hidden={value.id !== activeValue.id}
            >
              <div className="values__copy">
                <h3 className="values__title">{value.title}</h3>
                <p className="values__description">{value.description}</p>
              </div>
              <figure className="values__media">
                <img
                  src={value.image}
                  alt={value.imageAlt}
                  width={900}
                  height={1100}
                  loading="lazy"
                />
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
