import type { AdminProfile, UpdateAdminProfileInput } from '../types'
import type {
  AdminAnnouncement,
  AdminAnnouncementListResult,
  AdminDashboard,
  AdminDashboardRange,
  AdminFarmerListResult,
  AdminVideoDetail,
  AdminVideoListResult,
  AnnouncementStatus,
  CreateAnnouncementInput,
  EvidenceMutationResult,
  GroqAnalysis,
  PublishAnnouncementResult,
  UpdateAnnouncementInput,
} from './types'

const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ??
  'http://localhost:8080/api/v1'

/** Socket.IO shares the API origin; the REST prefix is not part of its path. */
export const SOCKET_URL = (() => {
  const configured = import.meta.env.VITE_SOCKET_URL?.replace(/\/$/, '')

  if (configured) {
    return configured
  }

  try {
    return new URL(API_URL).origin
  } catch {
    return typeof window === 'undefined' ? '' : window.location.origin
  }
})()

type ApiEnvelope<T> = {
  message?: string
  success?: boolean
  result?: T
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function readMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ApiEnvelope<unknown>
    if (body?.message) {
      return body.message
    }
  } catch {
    // The body was not JSON; fall through to the generic message.
  }

  return response.statusText || 'The request could not be completed.'
}

async function adminRequest<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)

  headers.set('Accept', 'application/json')
  headers.set('Authorization', `Bearer ${token}`)

  if (init.body) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    throw new ApiError(await readMessage(response), response.status)
  }

  const body = (await response.json()) as ApiEnvelope<T>

  if (body.result === undefined) {
    throw new ApiError('The API returned an empty response.', response.status)
  }

  return body.result
}

const queryString = (
  params: Record<string, string | number | undefined>,
): string => {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  })

  const value = search.toString()

  return value ? `?${value}` : ''
}

/**
 * Read the signed-in user's profile from the API. The role stored in the
 * database is the source of truth for city admin access — a Clerk session alone
 * is not enough.
 */
export async function fetchCurrentUser(token: string): Promise<AdminProfile> {
  const response = await fetch(`${API_URL}/users/me`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new ApiError(await readMessage(response), response.status)
  }

  const body = (await response.json()) as ApiEnvelope<AdminProfile>

  if (!body.result) {
    throw new ApiError('The API returned an empty profile.', response.status)
  }

  return body.result
}

export function updateCurrentUserProfile(
  token: string,
  updates: UpdateAdminProfileInput,
): Promise<AdminProfile> {
  return adminRequest<AdminProfile>('/users/me', token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

/**
 * Create the SIPAT profile for the signed-in Clerk account and grant it
 * `city_admin` access. Used by the city admin registration flow and as a repair
 * path when a Clerk account has no database profile yet.
 */
export async function registerCityAdminProfile(
  token: string,
): Promise<AdminProfile> {
  const response = await fetch(`${API_URL}/users/city-admin/register`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new ApiError(await readMessage(response), response.status)
  }

  const body = (await response.json()) as ApiEnvelope<AdminProfile>

  if (!body.result) {
    throw new ApiError(
      'The API did not return the new city admin profile.',
      response.status,
    )
  }

  return body.result
}

export function fetchAdminDashboard(
  token: string,
  range: AdminDashboardRange,
): Promise<AdminDashboard> {
  return adminRequest<AdminDashboard>(
    `/admin/dashboard${queryString({ range })}`,
    token,
  )
}

export function fetchAdminVideos(
  token: string,
  params: {
    page?: number
    limit?: number
    status?: string
    search?: string
  },
): Promise<AdminVideoListResult> {
  return adminRequest<AdminVideoListResult>(
    `/admin/videos${queryString(params)}`,
    token,
  )
}

export function fetchAdminVideo(
  token: string,
  videoId: string,
): Promise<AdminVideoDetail> {
  return adminRequest<AdminVideoDetail>(
    `/admin/videos/${encodeURIComponent(videoId)}`,
    token,
  )
}

export function fetchAdminFarmers(
  token: string,
  params: { page?: number; limit?: number; search?: string },
): Promise<AdminFarmerListResult> {
  return adminRequest<AdminFarmerListResult>(
    `/admin/farmers${queryString(params)}`,
    token,
  )
}

export function removeEvidence(
  token: string,
  diagnosisId: string,
  trackId: number,
): Promise<EvidenceMutationResult> {
  return adminRequest<EvidenceMutationResult>(
    `/admin/diagnoses/${encodeURIComponent(diagnosisId)}/evidence/${trackId}`,
    token,
    { method: 'DELETE' },
  )
}

export function correctEvidence(
  token: string,
  diagnosisId: string,
  trackId: number,
  corrected: { crop?: string; condition?: string },
): Promise<EvidenceMutationResult> {
  return adminRequest<EvidenceMutationResult>(
    `/admin/diagnoses/${encodeURIComponent(diagnosisId)}/evidence/${trackId}`,
    token,
    {
      method: 'PATCH',
      body: JSON.stringify(corrected),
    },
  )
}

export function reanalyzeDiagnosis(
  token: string,
  diagnosisId: string,
): Promise<{ diagnosisId: string; videoId: string; analysis: GroqAnalysis | null }> {
  return adminRequest(
    `/admin/diagnoses/${encodeURIComponent(diagnosisId)}/reanalyze`,
    token,
    { method: 'POST' },
  )
}

export function fetchAnnouncements(
  token: string,
  params: {
    page?: number
    limit?: number
    status?: AnnouncementStatus
    search?: string
  },
): Promise<AdminAnnouncementListResult> {
  return adminRequest<AdminAnnouncementListResult>(
    `/announcements${queryString(params)}`,
    token,
  )
}

export function createAnnouncement(
  token: string,
  input: CreateAnnouncementInput,
): Promise<AdminAnnouncement> {
  return adminRequest<AdminAnnouncement>('/announcements', token, {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateAnnouncement(
  token: string,
  announcementId: string,
  input: UpdateAnnouncementInput,
): Promise<AdminAnnouncement> {
  return adminRequest<AdminAnnouncement>(
    `/announcements/${encodeURIComponent(announcementId)}`,
    token,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  )
}

export function deleteAnnouncement(
  token: string,
  announcementId: string,
): Promise<{ deleted: boolean }> {
  return adminRequest<{ deleted: boolean }>(
    `/announcements/${encodeURIComponent(announcementId)}`,
    token,
    { method: 'DELETE' },
  )
}

export function publishAnnouncement(
  token: string,
  announcementId: string,
): Promise<PublishAnnouncementResult> {
  return adminRequest<PublishAnnouncementResult>(
    `/announcements/${encodeURIComponent(announcementId)}/publish`,
    token,
    { method: 'POST' },
  )
}
