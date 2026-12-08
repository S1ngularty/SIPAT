import { FiPlus, FiVolume2 } from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import './Pages.css'

export function AnnouncementsPage() {
  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Communication"
        title="Announcements"
        description="Publish city-wide advisories to farmers. Announcements are not connected to the API yet."
        actions={
          <>
            <span className="admin-badge admin-badge--neutral">
              Not connected
            </span>
            <button type="button" className="admin-button" disabled>
              <FiPlus aria-hidden="true" />
              New announcement
            </button>
          </>
        }
      />

      <section className="admin-card" aria-labelledby="announcements-title">
        <header className="admin-card__header">
          <div>
            <h2 id="announcements-title">City-wide advisories</h2>
            <p>Future messages will reach all registered farmers.</p>
          </div>
        </header>
        <div className="admin-card__body">
          <div className="admin-empty">
            <span className="admin-list__icon" aria-hidden="true">
              <FiVolume2 />
            </span>
            <strong>No announcements yet</strong>
            <p>
              The monitoring workspace currently uses farmer videos and
              diagnoses only. Announcement drafts, scheduling, and delivery will
              be added when the announcements module is connected.
            </p>
          </div>
        </div>
      </section>

      <p className="admin-note">
        Announcements are city-wide and will reach all registered farmers.
      </p>
    </div>
  )
}
