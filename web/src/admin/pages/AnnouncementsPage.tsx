import { FiEdit3, FiPlus, FiVolume2 } from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import './Pages.css'

type Announcement = {
  id: string
  title: string
  body: string
  audience: string
  status: 'Published' | 'Scheduled' | 'Draft'
  date: string
}

const announcements: Announcement[] = [
  {
    id: 'a-01',
    title: 'Rice blast advisory for Poblacion and Bitas',
    body: 'Elevated blast activity has been confirmed in both barangays. Farmers are advised to inspect lower leaves and avoid excessive nitrogen application.',
    audience: 'Poblacion, Bitas',
    status: 'Published',
    date: 'Published 2 hours ago',
  },
  {
    id: 'a-02',
    title: 'Brown planthopper monitoring alert',
    body: 'Report sightings through SIPAT. Field validation teams will visit affected paddies this week.',
    audience: 'All barangays',
    status: 'Scheduled',
    date: 'Scheduled for Dec 8, 8:00 AM',
  },
  {
    id: 'a-03',
    title: 'Weekly weather and crop outlook',
    body: 'Humid conditions are expected through the weekend, increasing fungal disease risk in low-lying fields.',
    audience: 'All barangays',
    status: 'Draft',
    date: 'Last edited yesterday',
  },
]

const statusTone: Record<Announcement['status'], string> = {
  Published: 'success',
  Scheduled: 'warning',
  Draft: 'neutral',
}

export function AnnouncementsPage() {
  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Communication"
        title="Announcements"
        description="Publish timely advisories to farmers and field teams. Target a single barangay or the whole city."
        actions={
          <>
            <span className="admin-badge admin-badge--neutral">Preview</span>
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
            <h2 id="announcements-title">Recent announcements</h2>
            <p>Draft, scheduled, and published messages</p>
          </div>
        </header>

        <ul className="admin-list">
          {announcements.map((announcement) => (
            <li key={announcement.id} className="admin-list__item">
              <span className="admin-list__icon" aria-hidden="true">
                <FiVolume2 />
              </span>
              <span className="admin-list__copy">
                <strong>{announcement.title}</strong>
                <p>{announcement.body}</p>
                <span className="admin-list__meta">
                  <span>{announcement.audience}</span>
                  <span aria-hidden="true">·</span>
                  <span>{announcement.date}</span>
                </span>
              </span>
              <span
                className={`admin-badge admin-badge--${statusTone[announcement.status]}`}
              >
                {announcement.status}
              </span>
              <button
                type="button"
                className="admin-icon-button"
                aria-label={`Edit ${announcement.title}`}
                disabled
              >
                <FiEdit3 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="admin-note">
        Announcement publishing is a placeholder. A future announcements module
        will handle drafts, scheduling, and delivery to the mobile app.
      </p>
    </div>
  )
}
