import { useState, type FormEvent } from 'react'
import { useAuth, useSignUp } from '@clerk/react'
import { Link, Navigate, useNavigate } from 'react-router'
import { registerCityAdminProfile } from '../api/client'
import { AuthShell } from './AuthShell'

type AuthError = {
  message?: string
  longMessage?: string
}

type Step = 'form' | 'verify'

function errorText(error: AuthError | null, fallback: string): string {
  return error?.longMessage ?? error?.message ?? fallback
}

export function SignUpPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const { signUp } = useSignUp()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('form')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoaded && isSignedIn) {
    return <Navigate to="/admin" replace />
  }

  const finishSignUp = async () => {
    if (!signUp) {
      return
    }

    const finalized = await signUp.finalize()

    if (finalized.error) {
      setError(errorText(finalized.error, 'Unable to finish creating your account.'))
      return
    }

    // Provision the SIPAT profile immediately. If this call races the new
    // session, the admin guard retries provisioning when /admin loads.
    try {
      const token = await getToken()
      if (token) {
        await registerCityAdminProfile(token)
      }
    } catch {
      // The guard owns the retry and error messaging.
    }

    navigate('/admin', { replace: true })
  }

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!signUp) {
      setError('Registration is still loading. Please try again.')
      return
    }

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Enter your first name, last name, and email address.')
      return
    }

    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }

    setError('')
    setSubmitting(true)

    try {
      const created = await signUp.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        emailAddress: email.trim(),
        password,
      })

      if (created.error) {
        setError(errorText(created.error, 'Unable to create your account.'))
        return
      }

      if (signUp.status === 'complete') {
        await finishSignUp()
        return
      }

      if (signUp.unverifiedFields.includes('email_address')) {
        const sent = await signUp.verifications.sendEmailCode()

        if (sent.error) {
          setError(
            errorText(sent.error, 'Unable to send the verification code.'),
          )
          return
        }

        setStep('verify')
        setInfo(`We sent a verification code to ${email.trim()}.`)
        return
      }

      setError(`Additional verification is required (${signUp.status}).`)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Unable to create your account.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!signUp) {
      return
    }

    if (!code.trim()) {
      setError('Enter the verification code from your email.')
      return
    }

    setError('')
    setSubmitting(true)

    try {
      const verified = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      })

      if (verified.error) {
        setError(errorText(verified.error, 'Unable to verify that code.'))
        return
      }

      if (signUp.status !== 'complete') {
        setError(`Verification is not complete yet (${signUp.status}).`)
        return
      }

      await finishSignUp()
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to verify that code.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    if (!signUp) {
      return
    }

    setError('')
    setSubmitting(true)

    try {
      const sent = await signUp.verifications.sendEmailCode()

      if (sent.error) {
        setError(errorText(sent.error, 'Unable to resend the code.'))
        return
      }

      setInfo(`A new verification code was sent to ${email.trim()}.`)
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to resend the code.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleChangeEmail = async () => {
    if (signUp) {
      await signUp.reset()
    }

    setStep('form')
    setCode('')
    setInfo('')
    setError('')
  }

  return (
    <AuthShell
      eyebrow="City administration"
      title="Set up your city workspace access."
      description="Create a SIPAT City Admin account to monitor reports, publish advisories, and coordinate response."
    >
      {step === 'form' ? (
        <form className="auth-form" onSubmit={handleCreate} noValidate>
          <div className="auth-form__head">
            <h1>Create account</h1>
            <p>Your city admin profile is created automatically.</p>
          </div>

          {error ? (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="auth-form__row">
            <div className="auth-form__field">
              <label htmlFor="signup-first-name">First name</label>
              <input
                id="signup-first-name"
                autoComplete="given-name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Maria"
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="signup-last-name">Last name</label>
              <input
                id="signup-last-name"
                autoComplete="family-name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Santos"
              />
            </div>
          </div>

          <div className="auth-form__field">
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@city.gov.ph"
            />
          </div>

          <div className="auth-form__field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
            />
            <small>Use 8 or more characters.</small>
          </div>

          <div id="clerk-captcha" className="auth-form__captcha" />

          <button
            type="submit"
            className="admin-button auth-form__submit"
            disabled={submitting || !isLoaded}
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>

          <p className="auth-form__alt">
            Already have an account?{' '}
            <Link to="/admin/sign-in">Sign in</Link>
          </p>

          <p className="auth-form__hint">
            Registration is email and password only. Google and other social
            sign-ins are disabled for this workspace.
          </p>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleVerify} noValidate>
          <div className="auth-form__head">
            <h1>Verify your email</h1>
            <p>Enter the code we sent to your inbox to finish registration.</p>
          </div>

          {info ? <p className="auth-form__info">{info}</p> : null}

          {error ? (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="auth-form__field">
            <label htmlFor="signup-code">Verification code</label>
            <input
              id="signup-code"
              className="auth-form__code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="000000"
            />
          </div>

          <button
            type="submit"
            className="admin-button auth-form__submit"
            disabled={submitting}
          >
            {submitting ? 'Verifying…' : 'Verify and continue'}
          </button>

          <div className="auth-form__actions">
            <button
              type="button"
              className="admin-button admin-button--quiet"
              onClick={handleResend}
              disabled={submitting}
            >
              Resend code
            </button>
            <button
              type="button"
              className="admin-button admin-button--quiet"
              onClick={handleChangeEmail}
              disabled={submitting}
            >
              Use a different email
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
