import { useCallback, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiTrash2,
  FiX,
} from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import {
  createAnnouncement,
  deleteAnnouncement,
  fetchAnnouncements,
  publishAnnouncement,
  updateAnnouncement,
} from '../api/client'
import type {
  AdminAnnouncement,
  AnnouncementStatus,
} from '../api/types'
import { formatDateTime } from '../data/analysis'
import { useAdminData } from '../hooks/useAdminData'
import './Pages.css'

const PAGE_SIZE = 20

const STATUS_FILTERS: Array<{
  value: AnnouncementStatus | 'all'
  label: string
}> = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'published', label: 'Published' },
]

const STATUS_TONES: Record<AnnouncementStatus, string> = {
  draft: 'neutral',
  scheduled: 'warning',
  published: 'success',
}

const STATUS_LABELS: Record<AnnouncementStatus, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  published: 'Published',
}

type Feedback = {
  tone: 'success' | 'danger'
  text: string
}

type FormMode =
  | { kind: 'create' }
  | { kind: 'edit'; announcement: AdminAnnouncement }

/** Convert an ISO timestamp into the value a `datetime-local` input expects. */
function toDateTimeInput(value: string | null): string {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const pad = (part: number) => String(part).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** One hour ahead, so a freshly opened schedule field is already valid. */
function defaultScheduleValue(): string {
  const date = new Date(Date.now() + 60 * 60 * 1000)

  return toDateTimeInput(date.toISOString())
}

interface AnnouncementFormProps {
  mode: FormMode
  onCancel: () => void
  onSaved: (announcement: AdminAnnouncement) => void
}

function AnnouncementForm({ mode, onCancel, onSaved }: AnnouncementFormProps) {
  const { getToken } = useAuth()
  const editing = mode.kind === 'edit' ? mode.announcement : null

  const [title, setTitle] = useState(editing?.title ?? '')
  const [body, setBody] = useState(editing?.body ?? '')
  const [scheduleEnabled, setScheduleEnabled] = useState(
    Boolean(editing?.scheduledAt),
  )
  const [scheduledAt, setScheduledAt] = useState(
    editing?.scheduledAt
      ? toDateTimeInput(editing.scheduledAt)
      : defaultScheduleValue(),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit =
    title.trim().length >= 3 &&
    body.trim().length >= 3 &&
    (!scheduleEnabled || scheduledAt.length > 0) &&
    !saving

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!canSubmit) return

    setSaving(true)
    setError(null)

    try {
      const token = await getToken()

      if (!token) {
        throw new Error('Your session expired. Sign in again.')
      }

      const iso = scheduleEnabled
        ? new Date(scheduledAt).toISOString()
        : null

      const saved =
        mode.kind === 'create'
          ? await createAnnouncement(token, {
              title: title.trim(),
              body: body.trim(),
              // Omitting the date keeps a new announcement as a draft.
              ...(iso ? { scheduledAt: iso } : {}),
            })
          : await updateAnnouncement(token, mode.announcement.id, {
              title: title.trim(),
              body: body.trim(),
              scheduledAt: iso,
            })

      onSaved(saved)
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'The announcement could not be saved.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <section
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-form-title"
      >
        <header className="admin-modal__header">
          <div>
            <h2 id="announcement-form-title">
              {mode.kind === 'create'
                ? 'New announcement'
                : 'Edit announcement'}
            </h2>
            <p>
              {mode.kind === 'create'
                ? 'Save as a draft or schedule it for the hourly delivery job.'
                : 'Update the message or change when it should be delivered.'}
            </p>
          </div>
          <button
            type="button"
            className="admin-icon-button"
            onClick={onCancel}
            aria-label="Close announcement form"
          >
            <FiX aria-hidden="true" />
          </button>
        </header>

        <form className="admin-modal__body admin-stack" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="announcement-title">Title</label>
            <input
              id="announcement-title"
              type="text"
              value={title}
              maxLength={160}
              required
              placeholder="e.g. Typhoon advisory for this week"
              onChange={(event) => setTitle(event.target.value)}
            />
            <small>{title.trim().length}/160 characters</small>
          </div>

          <div className="admin-field">
            <label htmlFor="announcement-body">Message</label>
            <textarea
              id="announcement-body"
              value={body}
              maxLength={2000}
              required
              rows={7}
              placeholder="Write the advisory farmers will see in their notifications."
              onChange={(event) => setBody(event.target.value)}
            />
            <small>{body.trim().length}/2000 characters</small>
          </div>

          <div className="admin-field">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={scheduleEnabled}
                onChange={(event) => setScheduleEnabled(event.target.checked)}
              />
              <span>
                <strong>Schedule delivery</strong>
                <small>
                  The scheduler checks every hour and publishes due
                  announcements. Leave this off to keep a draft.
                </small>
              </span>
            </label>

            {scheduleEnabled ? (
              <input
                type="datetime-local"
                value={scheduledAt}
                required
                aria-label="Scheduled delivery date and time"
                onChange={(event) => setScheduledAt(event.target.value)}
              />
            ) : null}
          </div>

          {error ? (
            <p className="report-feedback report-feedback--danger" role="alert">
              <FiAlertCircle aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <div className="admin-modal__footer">
            <button
              type="button"
              className="admin-button admin-button--ghost"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="admin-button" disabled={!canSubmit}>
              {scheduleEnabled ? (
                <FiCalendar aria-hidden="true" />
              ) : (
                <FiCheckCircle aria-hidden="true" />
              )}
              {saving
                ? 'Saving…'
                : scheduleEnabled
                  ? 'Save and schedule'
                  : 'Save draft'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export function AnnouncementsPage() {
  const { getToken } = useAuth()
  const [statusFilter, setStatusFilter] = useState<AnnouncementStatus | 'all'>(
    'all',
  )
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formMode, setFormMode] = useState<FormMode | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(
    (token: string) =>
      fetchAnnouncements(token, {
        page,
        limit: PAGE_SIZE,
        ...(statusFilter === 'all' ? {} : { status: statusFilter }),
        search: appliedSearch || undefined,
      }),
    [appliedSearch, page, statusFilter],
  )
  const { data, loading, error, reload } = useAdminData(
    load,
    `${statusFilter}|${appliedSearch}`,
  )

  const handleSaved = (announcement: AdminAnnouncement) => {
    setFormMode(null)
    setFeedback({
      tone: 'success',
      text:
        announcement.status === 'scheduled'
          ? 'Announcement saved and scheduled.'
          : announcement.status === 'published'
            ? 'Announcement published.'
            : 'Draft saved.',
    })
    reload()
  }

  const handlePublish = async (announcement: AdminAnnouncement) => {
    if (
      !window.confirm(
        `Publish “${announcement.title}” now? Every farmer will receive it in their notifications.`,
      )
    ) {
      return
    }

    setBusyId(announcement.id)
    setFeedback(null)

    try {
      const token = await getToken()

      if (!token) {
        throw new Error('Your session expired. Sign in again.')
      }

      const result = await publishAnnouncement(token, announcement.id)

      setFeedback({
        tone: 'success',
        text:
          result.recipients > 0
            ? `Published to ${result.recipients} farmer(s).`
            : 'Published. No farmers are registered yet.',
      })
      reload()
    } catch (reason) {
      setFeedback({
        tone: 'danger',
        text:
          reason instanceof Error
            ? reason.message
            : 'The announcement could not be published.',
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (announcement: AdminAnnouncement) => {
    if (
      !window.confirm(
        `Delete “${announcement.title}”? This cannot be undone.`,
      )
    ) {
      return
    }

    setBusyId(announcement.id)
    setFeedback(null)

    try {
      const token = await getToken()

      if (!token) {
        throw new Error('Your session expired. Sign in again.')
      }

      await deleteAnnouncement(token, announcement.id)
      setFeedback({ tone: 'success', text: 'Announcement deleted.' })
      reload()
    } catch (reason) {
      setFeedback({
        tone: 'danger',
        text:
          reason instanceof Error
            ? reason.message
            : 'The announcement could not be deleted.',
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Communication"
        title="Announcements"
        description="Send city-wide advisories to farmers. Drafts stay private, scheduled messages publish automatically every hour, and published messages land in every inbox."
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
            <button
              type="button"
              className="admin-button"
              onClick={() => setFormMode({ kind: 'create' })}
            >
              <FiPlus aria-hidden="true" />
              New announcement
            </button>
          </>
        }
      />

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

      <section className="admin-card" aria-labelledby="announcements-title">
        <header className="admin-card__header">
          <div>
            <h2 id="announcements-title">City-wide advisories</h2>
            <p>
              {data
                ? `${data.total} announcement${data.total === 1 ? '' : 's'} · page ${data.page} of ${Math.max(data.totalPages, 1)}`
                : 'Loading announcements…'}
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
              placeholder="Search title or message"
              aria-label="Search announcements"
            />
          </form>

          <div className="admin-filter-chips" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`admin-chip${statusFilter === filter.value ? ' is-active' : ''}`}
                aria-pressed={statusFilter === filter.value}
                onClick={() => {
                  setPage(1)
                  setStatusFilter(filter.value)
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="admin-card__body">
            <div className="admin-empty">
              <strong>Could not load announcements</strong>
              <p>{error}</p>
              <button type="button" className="admin-button" onClick={reload}>
                <FiRefreshCw aria-hidden="true" />
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--announcements">
              <thead>
                <tr>
                  <th>Announcement</th>
                  <th>Status</th>
                  <th>Schedule</th>
                  <th>Created</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {loading && !data ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="admin-empty">
                        <strong>Loading announcements…</strong>
                      </div>
                    </td>
                  </tr>
                ) : null}

                {data?.data.map((announcement) => {
                  const busy = busyId === announcement.id
                  const editable = announcement.status !== 'published'

                  return (
                    <tr key={announcement.id}>
                      <td>
                        <div className="admin-announcement-cell">
                          <strong>{announcement.title}</strong>
                          <p>{announcement.body}</p>
                          <small>
                            by{' '}
                            {announcement.createdByName ?? 'City admin'}
                          </small>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`admin-badge admin-badge--${STATUS_TONES[announcement.status]}`}
                        >
                          <span className="admin-badge__dot" />
                          {STATUS_LABELS[announcement.status]}
                        </span>
                      </td>
                      <td>
                        <div className="admin-announcement-dates">
                          {announcement.scheduledAt ? (
                            <span>
                              <FiCalendar aria-hidden="true" />
                              {formatDateTime(announcement.scheduledAt)}
                            </span>
                          ) : null}
                          {announcement.publishedAt ? (
                            <span>
                              <FiSend aria-hidden="true" />
                              {formatDateTime(announcement.publishedAt)}
                            </span>
                          ) : null}
                          {!announcement.scheduledAt &&
                          !announcement.publishedAt ? (
                            <span className="admin-muted">Not scheduled</span>
                          ) : null}
                        </div>
                      </td>
                      <td>{formatDateTime(announcement.createdAt)}</td>
                      <td>
                        <div className="admin-announcement-actions">
                          {announcement.status !== 'published' ? (
                            <button
                              type="button"
                              className="admin-button admin-button--ghost admin-button--compact"
                              onClick={() => handlePublish(announcement)}
                              disabled={busy}
                            >
                              <FiSend aria-hidden="true" />
                              Publish now
                            </button>
                          ) : null}

                          {editable ? (
                            <button
                              type="button"
                              className="admin-button admin-button--ghost admin-button--compact"
                              onClick={() =>
                                setFormMode({ kind: 'edit', announcement })
                              }
                              disabled={busy}
                            >
                              <FiEdit2 aria-hidden="true" />
                              Edit
                            </button>
                          ) : null}

                          <button
                            type="button"
                            className="admin-button admin-button--danger admin-button--compact"
                            onClick={() => handleDelete(announcement)}
                            disabled={busy}
                          >
                            <FiTrash2 aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {data && data.data.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="admin-empty">
                        <span className="admin-empty__icon" aria-hidden="true">
                          <FiCalendar />
                        </span>
                        <strong>No announcements found</strong>
                        <p>
                          {appliedSearch || statusFilter !== 'all'
                            ? 'Try a different search or status filter.'
                            : 'Create an advisory to keep farmers informed.'}
                        </p>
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
        Scheduled announcements are checked every hour by the backend scheduler.
        Publishing writes one notification per active farmer and sends a push to
        devices that registered an Expo token.
      </p>

      {formMode ? (
        <AnnouncementForm
          mode={formMode}
          onCancel={() => setFormMode(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  )
}
