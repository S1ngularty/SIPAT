import { useState, type FormEvent } from 'react'
import { useAuth, useSignIn } from '@clerk/react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AuthShell } from './AuthShell'

type AuthError = {
  message?: string
  longMessage?: string
}

function errorText(error: AuthError | null, fallback: string): string {
  return error?.longMessage ?? error?.message ?? fallback
}

function statusMessage(status: string): string {
  if (status === 'needs_second_factor') {
    return 'This account requires a second verification step, which is not supported here yet. Contact a SIPAT administrator.'
  }

  if (status === 'needs_client_trust') {
    return 'This browser needs an additional verification step before signing in. Contact a SIPAT administrator.'
  }

  if (status === 'needs_new_password') {
    return 'This account needs a new password before signing in.'
  }

  return `Sign-in needs an additional step (${status}). Contact a SIPAT administrator.`
}

export function SignInPage() {
  const { isLoaded, isSignedIn } = useAuth()
  const { signIn } = useSignIn()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoaded && isSignedIn) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!signIn) {
      setError('Authentication is still loading. Please try again.')
      return
    }

    if (!email.trim() || !password) {
      setError('Enter your email address and password.')
      return
    }

    setError('')
    setSubmitting(true)

    try {
      const result = await signIn.password({
        emailAddress: email.trim(),
        password,
      })

      if (result.error) {
        setError(errorText(result.error, 'Unable to sign in.'))
        return
      }

      if (signIn.status !== 'complete') {
        setError(statusMessage(signIn.status))
        return
      }

      const finalized = await signIn.finalize()

      if (finalized.error) {
        setError(errorText(finalized.error, 'Unable to finish signing in.'))
        return
      }

      navigate('/admin', { replace: true })
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to sign in.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="City administration"
      title="City operations, one clear view."
      description="Sign in to monitor pest and disease activity, review field reports, and coordinate the city response."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-form__head">
          <h1>Sign in</h1>
          <p>Use your SIPAT City Admin email and password.</p>
        </div>

        {error ? (
          <p className="auth-form__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="auth-form__field">
          <label htmlFor="signin-email">Email address</label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@city.gov.ph"
          />
        </div>

        <div className="auth-form__field">
          <label htmlFor="signin-password">Password</label>
          <input
            id="signin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
          />
        </div>

        <div id="clerk-captcha" className="auth-form__captcha" />

        <button
          type="submit"
          className="admin-button auth-form__submit"
          disabled={submitting || !isLoaded}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="auth-form__alt">
          New to the workspace?{' '}
          <Link to="/admin/sign-up">Create an account</Link>
        </p>

        <p className="auth-form__hint">
          Google and other social sign-ins are disabled. Sign in with your email
          and password.
        </p>
      </form>
    </AuthShell>
  )
}
