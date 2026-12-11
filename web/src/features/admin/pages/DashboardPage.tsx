import { useCallback, useState } from 'react'
import type { IconType } from 'react-icons'
import {
  FiActivity,
  FiArrowUpRight,
  FiClock,
  FiFileText,
  FiMapPin,
  FiRefreshCw,
} from 'react-icons/fi'
import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { HeatmapCard } from '../components/dashboard/HeatmapCard'
import { fetchAdminDashboard } from '../api/client'
import type {
  AdminDashboard,
  AdminDashboardRange,
  AdminFindingOccurrence,
  AdminRecentVideo,
} from '../api/types'
import {
  cropLabel,
  formatDateTime,
  formatPercent,
  prettifyLabel,
  statusLabels,
  statusTones,
} from '../data/analysis'
import { useAdminData } from '../hooks/useAdminData'
import { useAdminRealtime } from '../hooks/useAdminRealtime'
import './Dashboard.css'

const statIcons: Record<string, IconType> = {
  reports: FiFileText,
  queue: FiClock,
  findings: FiActivity,
  coverage: FiMapPin,
}

const dashboardRanges: Array<{
  value: AdminDashboardRange
  label: string
}> = [
  { value: '24h', label: '24 hours' },
  { value: '3d', label: '3 days' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: 'all', label: 'All time' },
]

const rangeDescriptions: Record<AdminDashboardRange, string> = {
  '24h': 'Showing recordings from the last 24 hours.',
  '3d': 'Showing recordings from the last 3 days.',
  '7d': 'Showing recordings from the last 7 days.',
  '30d': 'Showing recordings from the last 30 days.',
  all: 'Showing all recordings.',
}

export function DashboardPage() {
  const [range, setRange] = useState<AdminDashboardRange>('7d')
  const load = useCallback(
    (token: string) => fetchAdminDashboard(token, range),
    [range],
  )
  const { data, loading, error, reload, reset } = useAdminData(load, range)
  const handleRealtime = useCallback(() => {
    reload()
  }, [reload])
  const { connected } = useAdminRealtime(handleRealtime)

  const handleRangeChange = (nextRange: AdminDashboardRange) => {
    if (nextRange === range) {
      return
    }

    reset()
    setRange(nextRange)
  }

  const stateTitle = loading
    ? 'Loading city overview…'
    : error
      ? 'Could not load the dashboard'
      : 'No data available yet.'

  return (
    <div className="admin-page dashboard">
      <PageHeader
        eyebrow="City overview"
        title="Dashboard"
        description={`Monitor farmer video analyses, queue health, and where findings are being recorded across the city. ${rangeDescriptions[range]}`}
        actions={
          <>
            <span
              className={`admin-badge ${connected ? 'admin-badge--sage' : 'admin-badge--neutral'}`}
              title={
                connected
                  ? 'Live city admin updates are connected.'
                  : 'Live updates are connecting.'
              }
            >
              <span className="admin-badge__dot" />
              {connected ? 'Live updates' : 'Live data'}
            </span>
            <button
              type="button"
              className="admin-button admin-button--ghost"
              onClick={reload}
            >
              <FiRefreshCw aria-hidden="true" />
              Refresh
            </button>
          </>
        }
      />

      <section
        className="dashboard__range"
        aria-label="Dashboard reporting period"
      >
        <div className="dashboard__range-copy">
          <span className="admin-eyebrow">Reporting period</span>
          <strong>{rangeDescriptions[range]}</strong>
        </div>
        <div
          className="dashboard__range-options"
          role="group"
          aria-label="Filter dashboard by date"
        >
          {dashboardRanges.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`dashboard-range__button${range === option.value ? ' is-active' : ''}`}
              aria-pressed={range === option.value}
              onClick={() => handleRangeChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      {data ? (
        <DashboardContent data={data} />
      ) : (
        <DashboardState
          title={stateTitle}
          message={!loading && error ? error : undefined}
          onRetry={!loading && error ? reload : undefined}
        />
      )}
    </div>
  )
}

function DashboardContent({ data }: { data: AdminDashboard }) {
  const { stats, topConditions, topCrops, mapPoints, recentVideos } = data
  const inProgress = stats.queuedVideos + stats.processingVideos

  return (
    <>
      <section className="dashboard__stats" aria-label="Key indicators">
        <StatCard
          id="reports"
          label="Farmer videos"
          value={String(stats.totalVideos)}
          note={`${stats.completedVideos} completed · ${stats.completedPct.toFixed(0)}%`}
        />
        <StatCard
          id="queue"
          label="In queue or processing"
          value={String(inProgress)}
          note={`${stats.queuedVideos} queued · ${stats.processingVideos} processing`}
        />
        <StatCard
          id="findings"
          label="Detected findings"
          value={String(stats.totalFindings)}
          note={`${stats.totalDiagnoses} diagnoses from ${stats.totalFarmers} farmers`}
        />
        <StatCard
          id="coverage"
          label="Videos with location"
          value={formatPercent(stats.locationCoveragePct)}
          note={`${stats.locatedVideos} mapped · ${stats.unlocatedVideos} no location`}
        />
      </section>

      <div className="dashboard__main">
        <div className="dashboard__left">
          <HeatmapCard
            points={mapPoints}
            locatedVideos={stats.locatedVideos}
            unlocatedVideos={stats.unlocatedVideos}
          />
          <RecentVideos videos={recentVideos} />
        </div>

        <div className="dashboard__right">
          <FindingsCard
            title="Most common conditions"
            description="Share of detected findings in this period, including videos without location."
            items={topConditions}
            total={stats.totalFindings}
            labelFormatter={prettifyLabel}
          />
          <FindingsCard
            title="Crop mix"
            description="Crops associated with detected findings in this period."
            items={topCrops}
            total={stats.totalFindings}
            labelFormatter={cropLabel}
          />
        </div>
      </div>
    </>
  )
}

function StatCard({
  id,
  label,
  value,
  note,
}: {
  id: string
  label: string
  value: string
  note: string
}) {
  const Icon = statIcons[id] ?? FiActivity

  return (
    <article className="stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <span className="stat-card__icon" aria-hidden="true">
          <Icon />
        </span>
      </div>
      <strong className="stat-card__value">{value}</strong>
      <div className="stat-card__meta">{note}</div>
    </article>
  )
}

function FindingsCard({
  title,
  description,
  items,
  total,
  labelFormatter,
}: {
  title: string
  description: string
  items: AdminFindingOccurrence[]
  total: number
  labelFormatter: (value: string) => string
}) {
  const headingId = `findings-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`

  return (
    <section className="admin-card" aria-labelledby={headingId}>
      <header className="admin-card__header">
        <div>
          <h2 id={headingId}>{title}</h2>
          <p>{description}</p>
        </div>
      </header>

      <div className="admin-card__body">
        {items.length === 0 ? (
          <div className="admin-empty">
            <strong>No findings yet</strong>
            <p>Completed farmer analyses will appear here.</p>
          </div>
        ) : (
          <ul className="finding-bars">
            {items.map((item) => (
              <li key={item.label}>
                <div className="finding-bars__head">
                  <span>{labelFormatter(item.label)}</span>
                  <strong>{formatPercent(item.percentage)}</strong>
                </div>
                <div className="finding-bars__track" aria-hidden="true">
                  <span
                    style={{
                      width: `${Math.max(item.percentage, 2)}%`,
                    }}
                  />
                </div>
                <small>
                  {item.count} of {total} findings
                </small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function RecentVideos({ videos }: { videos: AdminRecentVideo[] }) {
  return (
    <section className="admin-card" aria-labelledby="recent-videos-title">
      <header className="admin-card__header">
        <div>
          <h2 id="recent-videos-title">Recent farmer videos</h2>
          <p>
            Latest uploads in this period, including queued and processing
            requests.
          </p>
        </div>
        <Link className="admin-button admin-button--quiet" to="/admin/reports">
          View all
          <FiArrowUpRight aria-hidden="true" />
        </Link>
      </header>

      {videos.length === 0 ? (
        <div className="admin-card__body">
          <div className="admin-empty">
            <strong>No videos yet</strong>
            <p>Farmer uploads will appear here as soon as they arrive.</p>
          </div>
        </div>
      ) : (
        <ul className="recent-reports">
          {videos.map((video) => (
            <li key={video.videoId}>
              <Link
                className="recent-reports__item"
                to={`/admin/reports/${video.videoId}`}
              >
                <span className="admin-table__avatar" aria-hidden="true">
                  {video.farmerName
                    .split(' ')
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')}
                </span>
                <span className="recent-reports__copy">
                  <strong>{video.farmerName}</strong>
                  <span>
                    {video.findingsCount > 0
                      ? `${video.findingsCount} findings · ${prettifyLabel(video.topCondition)}`
                      : video.status === 'completed'
                        ? 'No findings'
                        : 'Analysis not completed'}
                  </span>
                  <small>
                    {formatDateTime(video.createdAt)}
                    {video.hasLocation ? ' · location on map' : ' · no location'}
                  </small>
                </span>
                <span
                  className={`admin-badge admin-badge--${statusTones[video.status]}`}
                >
                  {statusLabels[video.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DashboardState({
  title,
  message,
  onRetry,
}: {
  title: string
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="admin-card">
      <div className="admin-card__body">
        <div className="admin-empty">
          <strong>{title}</strong>
          {message ? <p>{message}</p> : null}
          {onRetry ? (
            <button type="button" className="admin-button" onClick={onRetry}>
              <FiRefreshCw aria-hidden="true" />
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
