import { SignIn, useAuth } from '@clerk/react'
import { Navigate } from 'react-router'
import { AuthShell } from './AuthShell'
import { clerkAppearance } from './clerkAppearance'

export function SignInPage() {
  const { isLoaded, isSignedIn } = useAuth()

  if (isLoaded && isSignedIn) {
    return <Navigate to="/admin" replace />
  }

  return (
    <AuthShell
      eyebrow="Secure sign in"
      title="Field intelligence for the whole city."
      description="Sign in to monitor pest and disease activity, coordinate response, and keep every barangay informed."
    >
      <SignIn
        path="/admin/sign-in"
        routing="path"
        signUpUrl="/admin/sign-up"
        fallbackRedirectUrl="/admin"
        appearance={clerkAppearance}
      />
    </AuthShell>
  )
}
