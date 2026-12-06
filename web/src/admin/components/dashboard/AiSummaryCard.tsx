import { FiCpu, FiRefreshCw } from 'react-icons/fi'
import {
  aiSummary,
  severityLabels,
  type Severity,
} from '../../data/dashboard'

const insightColor: Record<Severity, string> = {
  low: 'var(--color-success)',
  moderate: 'var(--heat-moderate)',
  high: 'var(--heat-high)',
  critical: 'var(--heat-critical)',
}

export function AiSummaryCard() {
  return (
    <section className="admin-card ai-summary" aria-labelledby="ai-summary-title">
      <header className="admin-card__header">
        <div className="ai-summary__heading">
          <span className="ai-summary__icon" aria-hidden="true">
            <FiCpu />
          </span>
          <div>
            <h2 id="ai-summary-title">AI summary</h2>
            <p>
              Generated {aiSummary.generatedAt} · {aiSummary.period}
            </p>
          </div>
        </div>
        <span className="admin-badge admin-badge--sage">Preview</span>
      </header>

      <div className="admin-card__body ai-summary__body">
        <h3>{aiSummary.headline}</h3>

        {aiSummary.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}

        <ul className="ai-summary__insights">
          {aiSummary.insights.map((insight) => (
            <li key={insight.text}>
              <span
                className="ai-summary__dot"
                style={{ background: insightColor[insight.severity] }}
                aria-hidden="true"
              />
              <span>{insight.text}</span>
              <span className="ai-summary__severity">
                {severityLabels[insight.severity]}
              </span>
            </li>
          ))}
        </ul>

        <div className="ai-summary__callout">
          <span>Recommended action</span>
          <p>{aiSummary.recommendation}</p>
        </div>

        <div className="ai-summary__footer">
          <span>
            Based on {aiSummary.reportCount} reports. AI-generated — review before
            publishing.
          </span>
          <button type="button" className="admin-button admin-button--quiet" disabled>
            <FiRefreshCw aria-hidden="true" />
            Regenerate
          </button>
        </div>
      </div>
    </section>
  )
}
