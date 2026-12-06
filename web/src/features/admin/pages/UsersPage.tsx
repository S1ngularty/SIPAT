import { useMemo, useState } from 'react'
import { FiDownload, FiPlus, FiSearch } from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import './Pages.css'

type MockUser = {
  id: string
  name: string
  email: string
  barangay: string
  role: 'Farmer' | 'Technician' | 'Administrator'
  status: 'Active' | 'Invited' | 'Inactive'
  joined: string
}

const users: MockUser[] = [
  {
    id: 'u-01',
    name: 'Maria Santos',
    email: 'maria.santos@example.com',
    barangay: 'Poblacion',
    role: 'Farmer',
    status: 'Active',
    joined: 'Nov 28, 2026',
  },
  {
    id: 'u-02',
    name: 'Jose Dela Cruz',
    email: 'jose.delacruz@example.com',
    barangay: 'Bitas',
    role: 'Farmer',
    status: 'Active',
    joined: 'Nov 27, 2026',
  },
  {
    id: 'u-03',
    name: 'Andres Reyes',
    email: 'andres.reyes@example.com',
    barangay: 'Sumacab Este',
    role: 'Technician',
    status: 'Active',
    joined: 'Nov 24, 2026',
  },
  {
    id: 'u-04',
    name: 'Liza Garcia',
    email: 'liza.garcia@example.com',
    barangay: 'Mabini',
    role: 'Farmer',
    status: 'Invited',
    joined: 'Nov 22, 2026',
  },
  {
    id: 'u-05',
    name: 'Ramon Mendoza',
    email: 'ramon.mendoza@example.com',
    barangay: 'San Josef',
    role: 'Farmer',
    status: 'Active',
    joined: 'Nov 19, 2026',
  },
  {
    id: 'u-06',
    name: 'Carla Villanueva',
    email: 'carla.villanueva@example.com',
    barangay: 'Aduas',
    role: 'Administrator',
    status: 'Active',
    joined: 'Nov 12, 2026',
  },
  {
    id: 'u-07',
    name: 'Paulo Aquino',
    email: 'paulo.aquino@example.com',
    barangay: 'Balite',
    role: 'Farmer',
    status: 'Inactive',
    joined: 'Oct 30, 2026',
  },
]

const filters = ['All', 'Farmers', 'Technicians', 'Administrators'] as const
type Filter = (typeof filters)[number]

const filterRole: Record<Exclude<Filter, 'All'>, MockUser['role']> = {
  Farmers: 'Farmer',
  Technicians: 'Technician',
  Administrators: 'Administrator',
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function statusTone(status: MockUser['status']): string {
  if (status === 'Active') return 'success'
  if (status === 'Invited') return 'warning'
  return 'neutral'
}

export function UsersPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('All')

  const visibleUsers = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return users.filter((user) => {
      const matchesFilter =
        filter === 'All' || user.role === filterRole[filter]
      const matchesQuery =
        normalized.length === 0 ||
        [user.name, user.email, user.barangay, user.role]
          .join(' ')
          .toLowerCase()
          .includes(normalized)

      return matchesFilter && matchesQuery
    })
  }, [filter, query])

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="People"
        title="Users"
        description="Manage the farmers, field technicians, and staff who report and respond to crop problems across the city."
        actions={
          <>
            <span className="admin-badge admin-badge--neutral">Preview</span>
            <button type="button" className="admin-button admin-button--ghost" disabled>
              <FiDownload aria-hidden="true" />
              Export
            </button>
            <button type="button" className="admin-button" disabled>
              <FiPlus aria-hidden="true" />
              Invite user
            </button>
          </>
        }
      />

      <section className="admin-card" aria-labelledby="users-list-title">
        <header className="admin-card__header">
          <div>
            <h2 id="users-list-title">City accounts</h2>
            <p>
              {visibleUsers.length} of {users.length} accounts · sample data
            </p>
          </div>
        </header>

        <div className="admin-toolbar">
          <div className="admin-search">
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, or barangay"
              aria-label="Search users"
            />
          </div>

          <div className="admin-filter-chips" role="group" aria-label="Filter by role">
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
                <th>User</th>
                <th>Barangay</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span className="admin-table__person">
                      <span className="admin-table__avatar" aria-hidden="true">
                        {initials(user.name)}
                      </span>
                      <span>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>{user.barangay}</td>
                  <td>{user.role}</td>
                  <td>
                    <span className={`admin-badge admin-badge--${statusTone(user.status)}`}>
                      <span className="admin-badge__dot" />
                      {user.status}
                    </span>
                  </td>
                  <td>{user.joined}</td>
                </tr>
              ))}

              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="admin-empty">
                      <strong>No matching accounts</strong>
                      <p>Try a different search term or role filter.</p>
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <p className="admin-note">
        User management is not connected yet. The backend already exposes
        <code> /api/v1/users</code>; this table will use that endpoint once the
        city admin role is added to the API authorization rules.
      </p>
    </div>
  )
}
