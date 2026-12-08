import { useCallback, useState } from 'react'
import {
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
} from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import { fetchAdminFarmers } from '../api/client'
import { formatDate } from '../data/analysis'
import { useAdminData } from '../hooks/useAdminData'
import './Pages.css'

const PAGE_SIZE = 20

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function UsersPage() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)

  const load = useCallback(
    (token: string) =>
      fetchAdminFarmers(token, {
        page,
        limit: PAGE_SIZE,
        search: appliedSearch || undefined,
      }),
    [appliedSearch, page],
  )
  const { data, loading, error, reload } = useAdminData(load)

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="People"
        title="Farmers"
        description="Farmers registered in SIPAT. Open Reports to review their videos and analyses."
        actions={
          <>
            <span className="admin-badge admin-badge--sage">
              <span className="admin-badge__dot" />
              Live data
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

      <section className="admin-card" aria-labelledby="farmers-list-title">
        <header className="admin-card__header">
          <div>
            <h2 id="farmers-list-title">Registered farmers</h2>
            <p>
              {data
                ? `${data.total} farmers · page ${data.page} of ${Math.max(data.totalPages, 1)}`
                : 'Loading farmers…'}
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
              placeholder="Search farmer name or email"
              aria-label="Search farmers"
            />
          </form>
        </div>

        {error ? (
          <div className="admin-card__body">
            <div className="admin-empty">
              <strong>Could not load farmers</strong>
              <p>{error}</p>
              <button type="button" className="admin-button" onClick={reload}>
                <FiRefreshCw aria-hidden="true" />
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Status</th>
                  <th>Videos</th>
                  <th>Completed</th>
                  <th>Last video</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {loading && !data ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-empty">
                        <strong>Loading farmers…</strong>
                      </div>
                    </td>
                  </tr>
                ) : null}

                {data?.data.map((farmer) => (
                  <tr key={farmer.id}>
                    <td>
                      <span className="admin-table__person">
                        <span
                          className="admin-table__avatar"
                          aria-hidden="true"
                        >
                          {initials(farmer.name)}
                        </span>
                        <span>
                          <strong>{farmer.name}</strong>
                          <small>{farmer.email ?? 'No email on file'}</small>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-badge admin-badge--${farmer.isActive ? 'success' : 'neutral'}`}
                      >
                        <span className="admin-badge__dot" />
                        {farmer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{farmer.videoCount}</td>
                    <td>{farmer.completedCount}</td>
                    <td>{formatDate(farmer.lastVideoAt)}</td>
                    <td>{formatDate(farmer.createdAt)}</td>
                  </tr>
                ))}

                {data && data.data.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-empty">
                        <strong>No farmers match this search</strong>
                        <p>Try a different name or email.</p>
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
        Farmer accounts come from the existing users collection and are shown
        city-wide.
      </p>
    </div>
  )
}
