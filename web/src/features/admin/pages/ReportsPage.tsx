import { useCallback, useState } from 'react'
import {
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
} from 'react-icons/fi'
import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { fetchAdminVideos } from '../api/client'
import type { VideoStatus } from '../api/types'
import {
  formatDateTime,
  prettifyLabel,
  statusFilters,
  statusLabels,
  statusTones,
} from '../data/analysis'
import { useAdminData } from '../hooks/useAdminData'
import { useAdminRealtime } from '../hooks/useAdminRealtime'
import './Pages.css'

const PAGE_SIZE = 20

export function ReportsPage() {
  const [status, setStatus] = useState<VideoStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)

  const load = useCallback(
    (token: string) =>
      fetchAdminVideos(token, {
        page,
        limit: PAGE_SIZE,
        status: status === 'all' ? undefined : status,
        search: appliedSearch || undefined,
      }),
    [appliedSearch, page, status],
  )
  const { data, loading, error, reload } = useAdminData(load)
  const handleRealtime = useCallback(() => {
    if (page !== 1) {
      setPage(1)
      return
    }

    reload()
  }, [page, reload])
  const { connected } = useAdminRealtime(handleRealtime)

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Farmer analyses"
        title="Reports"
        description="View every farmer video, including requests still queued or processing. Open a completed video to review and correct its evidence."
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

      <section className="admin-card" aria-labelledby="reports-table-title">
        <header className="admin-card__header">
          <div>
            <h2 id="reports-table-title">All farmer videos</h2>
            <p>
              {data
                ? `${data.total} videos · page ${data.page} of ${Math.max(data.totalPages, 1)}`
                : 'Loading videos…'}
            </p>
          </div>
        </header>

        <div className="admin-toolbar">
          <form
            className="admin-search"
            onSubmit={(event) => {
              event.preventDefault()
              setPage(1)
              setAppliedSearch(search.trim())
            }}
          >
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search farmer, email, or file"
              aria-label="Search farmer videos"
            />
          </form>

          <div
            className="admin-filter-chips"
            role="group"
            aria-label="Filter by status"
          >
            {statusFilters.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`admin-chip${status === option.value ? ' is-active' : ''}`}
                aria-pressed={status === option.value}
                onClick={() => {
                  setStatus(option.value)
                  setPage(1)
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="admin-card__body">
            <div className="admin-empty">
              <strong>Could not load videos</strong>
              <p>{error}</p>
              <button type="button" className="admin-button" onClick={reload}>
                <FiRefreshCw aria-hidden="true" />
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table reports-table">
              <thead>
                <tr>
                  <th>Farmer / video</th>
                  <th>Status</th>
                  <th>Findings</th>
                  <th>Location</th>
                  <th>Submitted</th>
                  <th aria-label="Open" />
                </tr>
              </thead>
              <tbody>
                {loading && !data ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-empty">
                        <strong>Loading videos…</strong>
                      </div>
                    </td>
                  </tr>
                ) : null}

                {data?.data.map((video) => (
                  <tr key={video.videoId}>
                    <td>
                      <Link
                        className="admin-table__person reports-table__person"
                        to={`/admin/reports/${video.videoId}`}
                      >
                        {video.thumbnailUrl ? (
                          <img
                            className="reports-table__thumb"
                            src={video.thumbnailUrl}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <span
                            className="admin-table__avatar"
                            aria-hidden="true"
                          >
                            {video.farmer.name
                              .split(' ')
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join('')}
                          </span>
                        )}
                        <span>
                          <strong>{video.farmer.name}</strong>
                          <small>{video.originalFileName}</small>
                        </span>
                      </Link>
                    </td>
                    <td>
                      <span
                        className={`admin-badge admin-badge--${statusTones[video.status]}`}
                      >
                        <span className="admin-badge__dot" />
                        {statusLabels[video.status]}
                      </span>
                    </td>
                    <td>
                      {video.diagnosis ? (
                        <span className="reports-table__finding">
                          <strong>{video.diagnosis.findingsCount}</strong>
                          <small>
                            {prettifyLabel(video.diagnosis.topCondition)}
                          </small>
                        </span>
                      ) : (
                        <span className="admin-note">Not analyzed</span>
                      )}
                    </td>
                    <td>
                      {video.location ? (
                        <span className="reports-table__coords">
                          {video.location.latitude.toFixed(4)},{' '}
                          {video.location.longitude.toFixed(4)}
                        </span>
                      ) : (
                        <span className="admin-note">No location</span>
                      )}
                    </td>
                    <td className="activity-table__time">
                      {formatDateTime(video.createdAt)}
                    </td>
                    <td>
                      <Link
                        className="admin-button admin-button--quiet"
                        to={`/admin/reports/${video.videoId}`}
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}

                {data && data.data.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-empty">
                        <strong>No videos match this view</strong>
                        <p>Try another status or search term.</p>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 ? (
          <div className="admin-pagination">
            <button
              type="button"
              className="admin-button admin-button--ghost"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(value - 1, 1))}
            >
              <FiChevronLeft aria-hidden="true" />
              Previous
            </button>
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              className="admin-button admin-button--ghost"
              disabled={page >= data.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
              <FiChevronRight aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </section>

      <p className="admin-note">
        Videos without location are omitted from the map but still included in
        the dashboard finding percentages.
      </p>
    </div>
  )
}
