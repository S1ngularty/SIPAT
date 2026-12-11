import { useCallback, useState } from 'react'
import { useAuth } from '@clerk/react'
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCheckCircle,
  FiRefreshCw,
} from 'react-icons/fi'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import {
  correctEvidence,
  fetchAdminVideo,
  reanalyzeDiagnosis,
  removeEvidence,
} from '../api/client'
import type { AdminDiagnosisResult } from '../api/types'
import {
  CONDITION_OPTIONS,
  CROP_OPTIONS,
  canonicalCropValue,
  cropLabel,
  formatDateTime,
  prettifyLabel,
  statusLabels,
  statusTones,
} from '../data/analysis'
import { useAdminData } from '../hooks/useAdminData'
import {
  useAdminRealtime,
  type AdminRealtimeVideoEvent,
} from '../hooks/useAdminRealtime'
import './Pages.css'

type Feedback = {
  tone: 'success' | 'warning' | 'danger'
  text: string
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ReportDetailPage() {
  const { videoId = '' } = useParams<{ videoId: string }>()
  const { getToken } = useAuth()
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [busyTrack, setBusyTrack] = useState<number | null>(null)
  const [editingTrack, setEditingTrack] = useState<number | null>(null)
  const [draftCrop, setDraftCrop] = useState('')
  const [draftCondition, setDraftCondition] = useState('')
  const [reanalyzing, setReanalyzing] = useState(false)

  const load = useCallback(
    (token: string) => fetchAdminVideo(token, videoId),
    [videoId],
  )
  const { data, loading, error, reload } = useAdminData(load)
  const handleRealtime = useCallback(
    (event: AdminRealtimeVideoEvent) => {
      if (event.videoId === videoId) {
        reload()
      }
    },
    [reload, videoId],
  )
  useAdminRealtime(handleRealtime)

  const handleCorrect = async (
    diagnosisId: string,
    evidence: AdminDiagnosisResult,
  ) => {
    const token = await getToken()

    if (!token) {
      setFeedback({ tone: 'danger', text: 'Your session expired. Sign in again.' })
      return
    }

    setBusyTrack(evidence.trackId)
    setFeedback(null)

    try {
      const result = await correctEvidence(
        token,
        diagnosisId,
        evidence.trackId,
        {
          crop: draftCrop || undefined,
          condition: draftCondition || undefined,
        },
      )

      setEditingTrack(null)
      setFeedback({
        tone:
          result.archivedEvidenceCopied && result.analysis
            ? 'success'
            : 'warning',
        text: result.analysis
          ? result.archivedEvidenceCopied
            ? 'Evidence corrected. The original label was archived and the AI analysis was regenerated.'
            : 'Evidence corrected and the analysis was regenerated, but the archived image copy could not be saved.'
          : 'Evidence corrected, but the written AI analysis is empty. Use Regenerate analysis to retry.',
      })
      reload()
    } catch (reason: unknown) {
      setFeedback({
        tone: 'danger',
        text:
          reason instanceof Error
            ? reason.message
            : 'The evidence could not be corrected.',
      })
    } finally {
      setBusyTrack(null)
    }
  }

  const handleRemove = async (
    diagnosisId: string,
    evidence: AdminDiagnosisResult,
  ) => {
    if (
      !window.confirm(
        'Remove this evidence from the diagnosis? The original detection will be archived for model improvement, and the AI analysis will be regenerated.',
      )
    ) {
      return
    }

    const token = await getToken()

    if (!token) {
      setFeedback({ tone: 'danger', text: 'Your session expired. Sign in again.' })
      return
    }

    setBusyTrack(evidence.trackId)
    setFeedback(null)

    try {
      const result = await removeEvidence(token, diagnosisId, evidence.trackId)

      setFeedback({
        tone:
          result.archivedEvidenceCopied && result.analysis
            ? 'success'
            : 'warning',
        text: result.analysis
          ? result.archivedEvidenceCopied
            ? 'Evidence removed. The original detection was archived and the AI analysis was regenerated.'
            : 'Evidence removed and the analysis was regenerated, but the archived image copy could not be saved.'
          : 'Evidence removed. No written analysis remains; use Regenerate analysis when evidence is available.',
      })
      reload()
    } catch (reason: unknown) {
      setFeedback({
        tone: 'danger',
        text:
          reason instanceof Error
            ? reason.message
            : 'The evidence could not be removed.',
      })
    } finally {
      setBusyTrack(null)
    }
  }

  const handleReanalyze = async (diagnosisId: string) => {
    const token = await getToken()

    if (!token) {
      setFeedback({ tone: 'danger', text: 'Your session expired. Sign in again.' })
      return
    }

    setReanalyzing(true)
    setFeedback(null)

    try {
      const result = await reanalyzeDiagnosis(token, diagnosisId)
      setFeedback(
        result.analysis
          ? {
              tone: 'success',
              text: 'The AI analysis was regenerated from the current evidence.',
            }
          : {
              tone: 'warning',
              text: 'No analysis was produced. Check that evidence remains and try again.',
            },
      )
      reload()
    } catch (reason: unknown) {
      setFeedback({
        tone: 'danger',
        text:
          reason instanceof Error
            ? reason.message
            : 'The analysis could not be regenerated.',
      })
    } finally {
      setReanalyzing(false)
    }
  }

  if (loading && !data) {
    return (
      <DetailState
        title="Loading video analysis…"
        message="Fetching the farmer, video, and evidence record."
      />
    )
  }

  if (error && !data) {
    return (
      <DetailState
        title="Could not load this video"
        message={error}
        onRetry={reload}
      />
    )
  }

  if (!data) {
    return <DetailState title="Video not found" />
  }

  const { video, farmer, diagnosis } = data
  const farmerName = farmer?.name ?? 'Unknown farmer'
  const status = video.status
  const isPending = status === 'uploaded' || status === 'processing' || status === 'pending_upload'

  return (
    <div className="admin-page report-detail">
      <Link className="report-back" to="/admin/reports">
        <FiArrowLeft aria-hidden="true" />
        Back to reports
      </Link>

      <PageHeader
        eyebrow="Evidence review"
        title={farmerName}
        description={`${video.originalFileName} · submitted ${formatDateTime(video.createdAt)}`}
        actions={
          <>
            <span className={`admin-badge admin-badge--${statusTones[status]}`}>
              <span className="admin-badge__dot" />
              {statusLabels[status]}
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

      {feedback ? (
        <div
          className={`report-feedback report-feedback--${feedback.tone}`}
          role="status"
        >
          {feedback.tone === 'danger' ? (
            <FiAlertTriangle aria-hidden="true" />
          ) : (
            <FiCheckCircle aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <div className="report-detail__grid">
        <div className="report-detail__main">
          <section className="admin-card" aria-labelledby="video-preview-title">
            <header className="admin-card__header">
              <div>
                <h2 id="video-preview-title">Video</h2>
                <p>
                  {video.location
                    ? `Captured at ${video.location.latitude.toFixed(5)}, ${video.location.longitude.toFixed(5)}`
                    : 'No capture location — this video is not plotted on the map.'}
                </p>
              </div>
            </header>
            <div className="report-video">
              <video
                controls
                preload="metadata"
                src={video.videoUrl}
                poster={video.thumbnailUrl ?? undefined}
              >
                Your browser cannot play this video.
              </video>
            </div>
          </section>

          <section className="admin-card" aria-labelledby="evidence-title">
            <header className="admin-card__header">
              <div>
                <h2 id="evidence-title">Evidence</h2>
                <p>
                  {diagnosis
                    ? `${diagnosis.results.length} evidence crops. Correct a label or remove a false positive; the written AI analysis is regenerated from what remains.`
                    : 'Evidence will appear when the analysis finishes.'}
                </p>
              </div>
            </header>

            <div className="admin-card__body">
              {isPending && !diagnosis ? (
                <div className="admin-empty">
                  <strong>Analysis is still in progress</strong>
                  <p>
                    This video is {statusLabels[status].toLowerCase()}. Refresh
                    to check for evidence when processing completes.
                  </p>
                </div>
              ) : null}

              {!isPending && !diagnosis ? (
                <div className="admin-empty">
                  <strong>No diagnosis record</strong>
                  <p>
                    This video has no completed analysis. If the status is
                    failed, the farmer can retry the upload.
                  </p>
                </div>
              ) : null}

              {diagnosis && diagnosis.results.length === 0 ? (
                <div className="admin-empty">
                  <strong>No evidence remains</strong>
                  <p>
                    All detected evidence was removed or corrected. Regenerate
                    the analysis after adding or correcting evidence.
                  </p>
                </div>
              ) : null}

              {diagnosis && diagnosis.results.length > 0 ? (
                <ul className="evidence-grid">
                  {diagnosis.results.map((evidence) => {
                    const isEditing = editingTrack === evidence.trackId
                    const isBusy = busyTrack === evidence.trackId
                    const canonicalCrop = canonicalCropValue(evidence.crop)
                    const cropOptions = CROP_OPTIONS.some(
                      (option) => option.value === canonicalCrop,
                    )
                      ? CROP_OPTIONS
                      : [
                          {
                            value: canonicalCrop,
                            label: prettifyLabel(canonicalCrop),
                          },
                          ...CROP_OPTIONS,
                        ]
                    const conditionOptions = CONDITION_OPTIONS.includes(
                      evidence.condition as (typeof CONDITION_OPTIONS)[number],
                    )
                      ? CONDITION_OPTIONS
                      : [evidence.condition, ...CONDITION_OPTIONS]

                    return (
                      <li key={evidence.trackId} className="evidence-card">
                        <div className="evidence-card__media">
                          {evidence.evidenceUrl ? (
                            <a
                              href={evidence.evidenceUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open evidence crop ${evidence.trackId}`}
                            >
                              <img
                                src={evidence.evidenceUrl}
                                alt={`Evidence for ${prettifyLabel(evidence.condition)} on ${cropLabel(evidence.crop)}`}
                                loading="lazy"
                              />
                            </a>
                          ) : (
                            <span className="evidence-card__no-image">
                              No image
                            </span>
                          )}
                        </div>

                        <div className="evidence-card__body">
                          <div className="evidence-card__title">
                            <strong>{prettifyLabel(evidence.condition)}</strong>
                            <span>
                              {cropLabel(evidence.crop)} · track{' '}
                              {evidence.trackId}
                            </span>
                          </div>

                          <div className="evidence-card__facts">
                            <span>
                              Confidence{' '}
                              {Math.round(evidence.confidence * 100)}%
                            </span>
                            <span>
                              {evidence.observations} observations ·{' '}
                              {evidence.duration.toFixed(1)}s
                            </span>
                          </div>

                          {isEditing ? (
                            <form
                              className="evidence-form"
                              onSubmit={(event) => {
                                event.preventDefault()
                                void handleCorrect(diagnosis.id, evidence)
                              }}
                            >
                              <label>
                                Crop
                                <select
                                  value={draftCrop}
                                  onChange={(event) =>
                                    setDraftCrop(event.target.value)
                                  }
                                >
                                  {cropOptions.map((option) => (
                                    <option
                                      key={option.value}
                                      value={option.value}
                                    >
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label>
                                Condition
                                <select
                                  value={draftCondition}
                                  onChange={(event) =>
                                    setDraftCondition(event.target.value)
                                  }
                                >
                                  {conditionOptions.map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <div className="evidence-form__actions">
                                <button
                                  type="submit"
                                  className="admin-button"
                                  disabled={isBusy}
                                >
                                  {isBusy ? 'Saving…' : 'Save correction'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-button admin-button--ghost"
                                  disabled={isBusy}
                                  onClick={() => setEditingTrack(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="evidence-card__actions">
                              <button
                                type="button"
                                className="admin-button admin-button--ghost"
                                disabled={isBusy}
                                onClick={() => {
                                  setEditingTrack(evidence.trackId)
                                  setDraftCrop(canonicalCropValue(evidence.crop))
                                  setDraftCondition(evidence.condition)
                                  setFeedback(null)
                                }}
                              >
                                Correct label
                              </button>
                              <button
                                type="button"
                                className="admin-button admin-button--danger"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleRemove(diagnosis.id, evidence)
                                }
                              >
                                {isBusy ? 'Removing…' : 'Remove evidence'}
                              </button>
                            </div>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              ) : null}
            </div>
          </section>

          <p className="admin-note">
            The original misidentified crop is copied to a permanent archive and
            recorded in <code>evidence_corrections</code> before the diagnosis is
            changed. Re-analysis regenerates the Groq summary and
            recommendations from the current evidence; it does not re-run YOLO
            detection.
          </p>
        </div>

        <aside className="report-detail__side">
          <section className="admin-card" aria-labelledby="farmer-title">
            <header className="admin-card__header">
              <div>
                <h2 id="farmer-title">Farmer</h2>
                <p>Owner of this video</p>
              </div>
            </header>
            <div className="admin-card__body">
              {farmer ? (
                <div className="report-meta">
                  <div>
                    <span>Name</span>
                    <strong>{farmer.name}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{farmer.email ?? 'No email on file'}</strong>
                  </div>
                  <div>
                    <span>Account</span>
                    <strong>{farmer.isActive ? 'Active' : 'Inactive'}</strong>
                  </div>
                </div>
              ) : (
                <div className="admin-empty">
                  <strong>Farmer profile not found</strong>
                  <p>The video still appears in reports.</p>
                </div>
              )}
            </div>
          </section>

          <section className="admin-card" aria-labelledby="video-meta-title">
            <header className="admin-card__header">
              <div>
                <h2 id="video-meta-title">Video details</h2>
                <p>Upload and processing record</p>
              </div>
            </header>
            <div className="admin-card__body">
              <div className="report-meta">
                <div>
                  <span>Status</span>
                  <strong>{statusLabels[status]}</strong>
                </div>
                <div>
                  <span>Submitted</span>
                  <strong>{formatDateTime(video.createdAt)}</strong>
                </div>
                <div>
                  <span>Processed</span>
                  <strong>{formatDateTime(video.processedAt)}</strong>
                </div>
                <div>
                  <span>File</span>
                  <strong>{formatFileSize(video.fileSize)}</strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>
                    {video.location
                      ? `${video.location.latitude.toFixed(5)}, ${video.location.longitude.toFixed(5)}`
                      : 'Not available'}
                  </strong>
                </div>
              </div>
            </div>
          </section>

          <section className="admin-card" aria-labelledby="analysis-title">
            <header className="admin-card__header">
              <div>
                <h2 id="analysis-title">AI analysis</h2>
                <p>Written summary from the current evidence</p>
              </div>
            </header>
            <div className="admin-card__body">
              {diagnosis?.analysis ? (
                <div className="report-analysis">
                  <p>{diagnosis.analysis.summary}</p>
                  {diagnosis.analysis.recommendations.length > 0 ? (
                    <ul>
                      {diagnosis.analysis.recommendations.map(
                        (recommendation, index) => (
                          <li key={`${recommendation.text}-${index}`}>
                            {recommendation.text}
                          </li>
                        ),
                      )}
                    </ul>
                  ) : null}
                </div>
              ) : (
                <div className="admin-empty">
                  <strong>No written analysis yet</strong>
                  <p>
                    {diagnosis
                      ? 'Regenerate the analysis from the current evidence.'
                      : 'The analysis will appear when processing completes.'}
                  </p>
                </div>
              )}

              {diagnosis ? (
                <button
                  type="button"
                  className="admin-button admin-button--ghost report-analysis__action"
                  disabled={reanalyzing}
                  onClick={() => void handleReanalyze(diagnosis.id)}
                >
                  <FiRefreshCw aria-hidden="true" />
                  {reanalyzing ? 'Regenerating…' : 'Regenerate analysis'}
                </button>
              ) : null}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

function DetailState({
  title,
  message,
  onRetry,
}: {
  title: string
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="admin-page">
      <Link className="report-back" to="/admin/reports">
        <FiArrowLeft aria-hidden="true" />
        Back to reports
      </Link>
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
    </div>
  )
}
