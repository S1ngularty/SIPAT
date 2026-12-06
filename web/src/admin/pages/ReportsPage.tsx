import { useMemo, useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import { severityLabels, type Severity } from '../data/dashboard'
import './Pages.css'

type ReportRow = {
  id: string
  barangay: string
  problem: string
  severity: Severity
  status: 'Awaiting review' | 'Validated' | 'Resolved'
  date: string
}

const reports: ReportRow[] = [
  {
    id: 'RPT-1042',
    barangay: 'Poblacion',
    problem: 'Rice blast',
    severity: 'critical',
    status: 'Awaiting review',
    date: 'Dec 6, 9:42 AM',
  },
  {
    id: 'RPT-1041',
    barangay: 'Bitas',
    problem: 'Brown planthopper',
    severity: 'critical',
    status: 'Validated',
    date: 'Dec 6, 9:16 AM',
  },
  {
    id: 'RPT-1040',
    barangay: 'Sumacab Este',
    problem: 'Bacterial leaf blight',
    severity: 'high',
    status: 'Awaiting review',
    date: 'Dec 6, 8:31 AM',
  },
  {
    id: 'RPT-1039',
    barangay: 'Mabini',
    problem: 'Rice tungro',
    severity: 'high',
    status: 'Validated',
    date: 'Dec 5, 4:58 PM',
  },
  {
    id: 'RPT-1038',
    barangay: 'San Josef',
    problem: 'Stem borer',
    severity: 'moderate',
    status: 'Resolved',
    date: 'Dec 5, 3:20 PM',
  },
  {
    id: 'RPT-1037',
    barangay: 'Aduas',
    problem: 'Leaf folder',
    severity: 'moderate',
    status: 'Validated',
    date: 'Dec 5, 1:05 PM',
  },
  {
    id: 'RPT-1036',
    barangay: 'Balite',
    problem: 'Rice blast',
    severity: 'low',
    status: 'Resolved',
    date: 'Dec 4, 10:12 AM',
  },
]

const filters = ['All', 'Critical', 'High', 'Moderate'] as const
type Filter = (typeof filters)[number]

function severityTone(severity: Severity): string {
  if (severity === 'critical') return 'danger'
  if (severity === 'high') return 'warning'
  if (severity === 'moderate') return 'sage'
  return 'neutral'
}

function statusTone(status: ReportRow['status']): string {
  if (status === 'Resolved') return 'success'
  if (status === 'Validated') return 'sage'
  return 'warning'
}

export function ReportsPage() {
  const [filter, setFilter] = useState<Filter>('All')

  const visibleReports = useMemo(
    () =>
      filter === 'All'
        ? reports
        : reports.filter(
            (report) => severityLabels[report.severity] === filter,
          ),
    [filter],
  )

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Field intelligence"
        title="Reports"
        description="Review AI-assisted diagnoses submitted by farmers, validate hotspots, and track follow-up."
        actions={
          <>
            <span className="admin-badge admin-badge--neutral">Preview</span>
            <button type="button" className="admin-button admin-button--ghost" disabled>
              <FiDownload aria-hidden="true" />
              Export CSV
            </button>
          </>
        }
      />

      <section className="admin-card" aria-labelledby="reports-table-title">
        <header className="admin-card__header">
          <div>
            <h2 id="reports-table-title">All reports</h2>
            <p>
              {visibleReports.length} of {reports.length} reports · sample data
            </p>
          </div>
        </header>

        <div className="admin-toolbar">
          <div className="admin-filter-chips" role="group" aria-label="Filter by severity">
            {filters.map((option) => (
              <button
                key={option}
                type="button"
                className={`admin-chip${filter === option ? ' is-active' : ''}`}
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Barangay</th>
                <th>Diagnosis</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {visibleReports.map((report) => (
                <tr key={report.id}>
                  <td>
                    <strong>{report.id}</strong>
                  </td>
                  <td>{report.barangay}</td>
                  <td>{report.problem}</td>
                  <td>
                    <span className={`admin-badge admin-badge--${severityTone(report.severity)}`}>
                      <span className="admin-badge__dot" />
                      {severityLabels[report.severity]}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-badge admin-badge--${statusTone(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="activity-table__time">{report.date}</td>
                </tr>
              ))}

              {visibleReports.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="admin-empty">
                      <strong>No reports at this severity</strong>
                      <p>Choose another filter to see more reports.</p>
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <p className="admin-note">
        Report review is a placeholder. It will connect to the diagnosis and
        video modules so city staff can validate AI results and trigger follow-up
        visits.
      </p>
    </div>
  )
}
