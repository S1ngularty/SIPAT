import { useCallback, useEffect, useState } from 'react'
import { useAuth, useClerk } from '@clerk/react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { ApiError, fetchCurrentUser } from '../api/client'
import { canAccessCityAdmin, type AdminProfile } from '../types'
import { AdminStateScreen } from './AdminStateScreen'
import { AuthLoading } from './AuthLoading'
import './auth.css'

type GateState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'denied'; profile: AdminProfile; reason: 'role' | 'missing' }
  | { status: 'ready'; profile: AdminProfile }

/**
 * Guard for every admin page.
 *
 * Two gates must pass:
 * 1. A valid Clerk session (redirects to the hidden sign-in page when absent).
 * 2. A SIPAT profile whose role is `admin` or `city_admin`.
 */
export function RequireCityAdmin() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const { signOut } = useClerk()
  const location = useLocation()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<GateState>({ status: 'loading' })

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return
    }

    let cancelled = false

    const run = async () => {
      try {
        const token = await getToken()

        if (!token) {
          throw new ApiError('Your session expired. Please sign in again.', 401)
        }

        const profile = await fetchCurrentUser(token)

        if (cancelled) {
          return
        }

        if (!canAccessCityAdmin(profile.role)) {
          setState({ status: 'denied', profile, reason: 'role' })
          return
        }

        setState({ status: 'ready', profile })
      } catch (error) {
        if (cancelled) {
          return
        }

        if (error instanceof ApiError && error.status === 404) {
          setState({
            status: 'denied',
            profile: {
              id: '',
              clerkId: '',
              name: 'SIPAT account',
              role: 'user',
              isActive: true,
            },
            reason: 'missing',
          })
          return
        }

        setState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Unable to verify your access right now.',
        })
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [attempt, getToken, isLoaded, isSignedIn])

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  const handleSignOut = useCallback(async () => {
    await signOut()
    navigate('/admin/sign-in', { replace: true })
  }, [navigate, signOut])

  if (!isLoaded) {
    return <AuthLoading label="Checking your session…" />
  }

  if (!isSignedIn) {
    return (
      <Navigate
        to="/admin/sign-in"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (state.status === 'loading') {
    return <AuthLoading label="Verifying city admin access…" />
  }

  if (state.status === 'error') {
    return (
      <AdminStateScreen
        tone="error"
        eyebrow="Access check failed"
        title="We couldn't verify your account."
        description={`${state.message} Make sure the SIPAT API is running, then try again.`}
        actions={
          <>
            <button type="button" className="admin-button" onClick={handleRetry}>
              Try again
            </button>
            <button
              type="button"
              className="admin-button admin-button--ghost"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </>
        }
      />
    )
  }

  if (state.status === 'denied') {
    const missingProfile = state.reason === 'missing'

    return (
      <AdminStateScreen
        tone="denied"
        eyebrow="Restricted area"
        title={
          missingProfile
            ? 'No SIPAT profile was found for this account.'
            : 'This account does not have city admin access.'
        }
        description={
          missingProfile
            ? 'Ask a SIPAT administrator to create or verify your profile before signing in again.'
            : `Signed in as ${state.profile.email ?? state.profile.name}. City admin tools are limited to authorized city personnel.`
        }
        actions={
          <>
            <button
              type="button"
              className="admin-button admin-button--ghost"
              onClick={handleSignOut}
            >
              Sign out
            </button>
            <a className="admin-button admin-button--quiet" href="/">
              Return to the public site
            </a>
          </>
        }
      />
    )
  }

  return <Outlet context={{ profile: state.profile }} />
}
