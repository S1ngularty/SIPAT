import type { AdminProfile } from '../types'

const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ??
  'http://localhost:8080/api/v1'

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
