import { FiArrowUpRight } from 'react-icons/fi'
import { Link } from 'react-router'
import {
  heatColors,
  hotspots,
  recentReports,
  severityLabels,
} from '../../data/dashboard'

const priorityHotspots = [...hotspots]
  .sort((a, b) => b.reports - a.reports)
  .slice(0, 4)

export function PriorityAlerts() {
  return (
    <section className="admin-card" aria-labelledby="priority-title">
      <header className="admin-card__header">
        <div>
          <h2 id="priority-title">Priority hotspots</h2>
          <p>Ranked by report volume</p>
        </div>
        <Link className="admin-button admin-button--quiet" to="/admin/reports">
          View all
          <FiArrowUpRight aria-hidden="true" />
        </Link>
      </header>

      <ul className="activity-list">
        {priorityHotspots.map((spot, index) => (
          <li key={spot.id} className="activity-list__item">
            <span className="activity-list__rank" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="activity-list__copy">
              <strong>{spot.name}</strong>
              <span>{spot.problem}</span>
            </span>
            <span className="activity-list__count">
              <strong>{spot.reports}</strong>
              <span>reports</span>
            </span>
            <span
              className="admin-badge"
              style={{
                background: `${heatColors[spot.severity]}33`,
                color:
                  spot.severity === 'critical' || spot.severity === 'high'
                    ? 'var(--color-danger)'
                    : 'var(--color-text)',
              }}
            >
              <span
                className="admin-badge__dot"
                style={{ background: heatColors[spot.severity] }}
              />
              {severityLabels[spot.severity]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function RecentReports() {
  return (
    <section className="admin-card" aria-labelledby="recent-title">
      <header className="admin-card__header">
        <div>
          <h2 id="recent-title">Recent reports</h2>
          <p>Latest field submissions</p>
        </div>
        <Link className="admin-button admin-button--quiet" to="/admin/reports">
          Open
          <FiArrowUpRight aria-hidden="true" />
        </Link>
      </header>

      <ul className="recent-reports">
        {recentReports.map((report) => (
          <li key={report.id} className="recent-reports__item">
            <span className="admin-table__avatar" aria-hidden="true">
              {report.farmer
                .split(' ')
                .map((part) => part[0])
                .join('')}
            </span>
            <span className="recent-reports__copy">
              <strong>{report.farmer}</strong>
              <span>
                {report.barangay} · {report.problem}
              </span>
              <small>
                {report.id} · {report.reportedAt}
              </small>
            </span>
            <span className={`admin-badge admin-badge--${badgeTone(report.severity)}`}>
              {severityLabels[report.severity]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function badgeTone(severity: keyof typeof severityLabels): string {
  if (severity === 'critical') return 'danger'
  if (severity === 'high') return 'warning'
  if (severity === 'moderate') return 'sage'
  return 'neutral'
}
