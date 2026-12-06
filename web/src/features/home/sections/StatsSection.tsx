import { stats, statsContent } from '../content'
import { Reveal } from '@/shared/components/ui/Reveal'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import './StatsSection.css'

export function StatsSection() {
  return (
    <section className="section stats" id="impact">
      <div className="container">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow={statsContent.eyebrow}
            title={statsContent.title}
            description={statsContent.description}
          />
        </Reveal>

        <ul className="stats__grid">
          {stats.map((stat, index) => (
            <li className="stats__item" key={stat.label}>
              <Reveal delay={index * 80}>
                <p className="stats__value">{stat.value}</p>
                <p className="stats__label">{stat.label}</p>
                <p className="stats__description">{stat.description}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
