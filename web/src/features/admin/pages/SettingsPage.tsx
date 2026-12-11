import { useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { useOutletContext } from 'react-router'
import {
  FiAlertCircle,
  FiCheckCircle,
  FiMail,
  FiMapPin,
  FiSave,
  FiShield,
} from 'react-icons/fi'
import { updateCurrentUserProfile } from '../api/client'
import { PageHeader } from '../components/PageHeader'
import type { AdminOutletContext, AdminProfile } from '../types'
import './Pages.css'

type Feedback = {
  tone: 'success' | 'danger'
  text: string
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function cityLabel(profile: AdminProfile): string {
  const city = profile.farmLocation?.municipality?.trim()
  const province = profile.farmLocation?.province?.trim()

  if (city && province) {
    return `${city}, ${province}`
  }

  return city || 'Not set'
}

export function SettingsPage() {
  const { profile, updateProfile } = useOutletContext<AdminOutletContext>()
  const { getToken } = useAuth()
  const [name, setName] = useState(profile.name)
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber ?? '')
  const [city, setCity] = useState(profile.farmLocation?.municipality ?? '')
  const [province, setProvince] = useState(profile.farmLocation?.province ?? '')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const displayName = name.trim() || profile.name || 'City administrator'
  const roleLabel =
    profile.role === 'city_admin' ? 'City administrator' : 'Administrator'
  const savedCity = cityLabel(profile)
  const previewCity = cityLabel({
    ...profile,
    farmLocation: {
      ...profile.farmLocation,
      municipality: city.trim() || undefined,
      province: province.trim() || undefined,
    },
  })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (saving) {
      return
    }

    const trimmedName = name.trim()

    if (trimmedName.length < 2) {
      setFeedback({
        tone: 'danger',
        text: 'Enter a name with at least two characters.',
      })
      return
    }

    setSaving(true)
    setFeedback(null)

    try {
      const token = await getToken()

      if (!token) {
        throw new Error('Your session expired. Please sign in again.')
      }

      const updated = await updateCurrentUserProfile(token, {
        name: trimmedName,
        ...(phoneNumber.trim()
          ? { phoneNumber: phoneNumber.trim() }
          : {}),
        farmLocation: {
          ...(province.trim() ? { province: province.trim() } : {}),
          ...(city.trim() ? { municipality: city.trim() } : {}),
        },
      })

      updateProfile(updated)
      setName(updated.name)
      setPhoneNumber(updated.phoneNumber ?? '')
      setCity(updated.farmLocation?.municipality ?? '')
      setProvince(updated.farmLocation?.province ?? '')
      setFeedback({
        tone: 'success',
        text: 'Profile and city settings saved.',
      })
    } catch (error) {
      setFeedback({
        tone: 'danger',
        text:
          error instanceof Error
            ? error.message
            : 'The profile could not be saved right now.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Update the account profile and the city label used across this monitoring workspace."
        actions={
          <span className="admin-badge admin-badge--neutral">
            Editable settings
          </span>
        }
      />

      <div className="admin-settings-grid">
        <section className="admin-card" aria-labelledby="settings-form-title">
          <header className="admin-card__header">
            <div>
              <h2 id="settings-form-title">Profile and city</h2>
              <p>
                Your name and city appear in the workspace header. The map still
                uses browser location to center itself.
              </p>
            </div>
          </header>

          <form className="admin-card__body admin-stack" onSubmit={handleSubmit}>
            <div className="admin-form-grid">
              <div className="admin-field admin-field--wide">
                <label htmlFor="settings-name">Full name</label>
                <input
                  id="settings-name"
                  name="name"
                  type="text"
                  value={name}
                  autoComplete="name"
                  maxLength={100}
                  required
                  onChange={(event) => setName(event.target.value)}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="settings-city">City / municipality</label>
                <input
                  id="settings-city"
                  name="city"
                  type="text"
                  value={city}
                  placeholder="e.g. your city"
                  autoComplete="address-level2"
                  maxLength={100}
                  onChange={(event) => setCity(event.target.value)}
                />
                <small>Used as the workspace city label.</small>
              </div>

              <div className="admin-field">
                <label htmlFor="settings-province">Province</label>
                <input
                  id="settings-province"
                  name="province"
                  type="text"
                  value={province}
                  placeholder="e.g. Nueva Ecija"
                  autoComplete="address-level1"
                  maxLength={100}
                  onChange={(event) => setProvince(event.target.value)}
                />
                <small>Shown with the city in account details.</small>
              </div>

              <div className="admin-field admin-field--wide">
                <label htmlFor="settings-phone">Phone number</label>
                <input
                  id="settings-phone"
                  name="phone"
                  type="tel"
                  value={phoneNumber}
                  placeholder="Optional contact number"
                  autoComplete="tel"
                  maxLength={30}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                />
                <small>
                  Leave this blank to keep the current number unchanged.
                </small>
              </div>
            </div>

            {feedback ? (
              <p
                className={`report-feedback report-feedback--${feedback.tone}`}
                role={feedback.tone === 'danger' ? 'alert' : 'status'}
              >
                {feedback.tone === 'success' ? (
                  <FiCheckCircle aria-hidden="true" />
                ) : (
                  <FiAlertCircle aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </p>
            ) : null}

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-button"
                disabled={saving || name.trim().length < 2}
              >
                <FiSave aria-hidden="true" />
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <span className="admin-note">
                Email and role stay managed by Clerk and SIPAT administrators.
              </span>
            </div>
          </form>
        </section>

        <section className="admin-card" aria-labelledby="settings-account-title">
          <header className="admin-card__header">
            <div>
              <h2 id="settings-account-title">Account summary</h2>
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

            <div className="settings-city-preview">
              <span className="admin-eyebrow">Workspace city</span>
              <strong>{previewCity}</strong>
              <p>
                {previewCity === savedCity
                  ? 'Current workspace label'
                  : 'Unsaved preview'}
              </p>
            </div>

            <p className="admin-note">
              <FiMapPin aria-hidden="true" />
              <span>
                The top bar uses this city label. The dashboard map requests
                browser location and shows the detected city, or coordinates when
                no city can be identified.
              </span>
            </p>
            <p className="admin-note">
              <FiMail aria-hidden="true" />
              <span>
                Contact a SIPAT administrator if the email or role on this
                account needs to change.
              </span>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
