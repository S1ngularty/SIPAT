import { useOutletContext } from 'react-router'
import { FiSave, FiShield } from 'react-icons/fi'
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
        description="Configure the city workspace, alert preferences, and account details."
        actions={<span className="admin-badge admin-badge--neutral">Preview</span>}
      />

      <div className="admin-settings-grid">
        <section className="admin-card" aria-labelledby="city-profile-title">
          <header className="admin-card__header">
            <div>
              <h2 id="city-profile-title">City profile</h2>
              <p>Shown on advisories and shared reports</p>
            </div>
          </header>

          <form
            className="admin-card__body admin-stack"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="city-name">City</label>
                <input id="city-name" defaultValue="Cabanatuan City" />
              </div>

              <div className="admin-field">
                <label htmlFor="province">Province</label>
                <input id="province" defaultValue="Nueva Ecija" />
              </div>

              <div className="admin-field">
                <label htmlFor="contact-email">Contact email</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="agriculture@city.gov.ph"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="hotline">Agriculture hotline</label>
                <input id="hotline" type="tel" placeholder="+63 44 000 0000" />
              </div>

              <div className="admin-field admin-field--wide">
                <label htmlFor="advisory-footer">Advisory footer</label>
                <textarea
                  id="advisory-footer"
                  rows={3}
                  placeholder="Text appended to published announcements."
                />
                <small>Keep this short; it appears on every advisory.</small>
              </div>
            </div>

            <div className="admin-form-actions">
              <button type="submit" className="admin-button" disabled>
                <FiSave aria-hidden="true" />
                Save changes
              </button>
              <button type="button" className="admin-button admin-button--ghost" disabled>
                Reset
              </button>
              <span className="admin-note">Changes are not saved in this preview.</span>
            </div>
          </form>
        </section>

        <div className="admin-stack">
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

          <section className="admin-card" aria-labelledby="notifications-title">
            <header className="admin-card__header">
              <div>
                <h2 id="notifications-title">Notifications</h2>
                <p>How the workspace reaches you</p>
              </div>
            </header>
            <div className="admin-card__body">
              <div className="admin-toggle-list">
                <div className="admin-toggle">
                  <div className="admin-toggle__copy">
                    <strong>Critical hotspot alerts</strong>
                    <span>Email me when a barangay crosses the critical threshold.</span>
                  </div>
                  <button
                    type="button"
                    className="admin-toggle__switch"
                    data-on="true"
                    role="switch"
                    aria-checked="true"
                    aria-label="Critical hotspot alerts"
                    disabled
                  />
                </div>

                <div className="admin-toggle">
                  <div className="admin-toggle__copy">
                    <strong>Weekly digest</strong>
                    <span>A Monday summary of reports, hotspots, and resolutions.</span>
                  </div>
                  <button
                    type="button"
                    className="admin-toggle__switch"
                    data-on="true"
                    role="switch"
                    aria-checked="true"
                    aria-label="Weekly digest"
                    disabled
                  />
                </div>

                <div className="admin-toggle">
                  <div className="admin-toggle__copy">
                    <strong>Announcement replies</strong>
                    <span>Notify me when farmers respond to a city advisory.</span>
                  </div>
                  <button
                    type="button"
                    className="admin-toggle__switch"
                    role="switch"
                    aria-checked="false"
                    aria-label="Announcement replies"
                    disabled
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
