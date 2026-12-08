import { useOutletContext } from 'react-router'
import { FiArchive, FiDatabase, FiMapPin, FiShield } from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import type { AdminOutletContext } from '../types'
import './Pages.css'

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function SettingsPage() {
  const { profile } = useOutletContext<AdminOutletContext>()
  const displayName = profile.name || 'City administrator'
  const roleLabel =
    profile.role === 'city_admin' ? 'City administrator' : 'Administrator'

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="How this monitoring workspace is scoped and where its data comes from."
        actions={
          <span className="admin-badge admin-badge--neutral">
            Read-only view
          </span>
        }
      />

      <div className="admin-settings-grid">
        <section className="admin-card" aria-labelledby="workspace-title">
          <header className="admin-card__header">
            <div>
              <h2 id="workspace-title">Workspace scope</h2>
              <p>City-wide monitoring only</p>
            </div>
          </header>

          <ul className="admin-list">
            <li className="admin-list__item">
              <span className="admin-list__icon" aria-hidden="true">
                <FiDatabase />
              </span>
              <span className="admin-list__copy">
                <strong>Existing data sources</strong>
                <p>
                  Dashboard and report data come from the users, videos, and
                  diagnoses collections. No extra monitoring fields are added.
                </p>
              </span>
            </li>
            <li className="admin-list__item">
              <span className="admin-list__icon" aria-hidden="true">
                <FiMapPin />
              </span>
              <span className="admin-list__copy">
                <strong>Video locations</strong>
                <p>
                  Map points use the coordinates stored on each video. Videos
                  without coordinates stay out of the map but count in finding
                  percentages.
                </p>
              </span>
            </li>
            <li className="admin-list__item">
              <span className="admin-list__icon" aria-hidden="true">
                <FiArchive />
              </span>
              <span className="admin-list__copy">
                <strong>Evidence corrections</strong>
                <p>
                  Corrected or removed evidence is archived before the AI
                  summary is regenerated, so misclassifications can improve the
                  model later.
                </p>
              </span>
            </li>
          </ul>
        </section>

        <section className="admin-card" aria-labelledby="account-title">
          <header className="admin-card__header">
            <div>
              <h2 id="account-title">Your account</h2>
              <p>Signed in through Clerk</p>
            </div>
          </header>
          <div className="admin-card__body admin-stack">
            <div className="admin-profile">
              <span className="admin-profile__avatar" aria-hidden="true">
                {initials(displayName)}
              </span>
              <span className="admin-profile__copy">
                <strong>{displayName}</strong>
                <span>{profile.email ?? 'No email on file'}</span>
              </span>
            </div>

            <div className="admin-list__meta">
              <span className="admin-badge admin-badge--sage">
                <FiShield aria-hidden="true" />
                {roleLabel}
              </span>
              <span className="admin-badge admin-badge--success">Active</span>
            </div>

            <p className="admin-note">
              Role and access changes are managed by a SIPAT administrator.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
