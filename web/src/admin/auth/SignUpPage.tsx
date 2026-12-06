import { SignUp, useAuth } from '@clerk/react'
import { Navigate } from 'react-router'
import { AuthShell } from './AuthShell'
import { clerkAppearance } from './clerkAppearance'

export function SignUpPage() {
  const { isLoaded, isSignedIn } = useAuth()

  if (isLoaded && isSignedIn) {
    return <Navigate to="/admin" replace />
  }

  return (
    <AuthShell
      eyebrow="Create an account"
      title="Join the city response network."
      description="Create your SIPAT account. A city administrator will grant workspace access once your role is verified."
    >
      <SignUp
        path="/admin/sign-up"
        routing="path"
        signInUrl="/admin/sign-in"
        fallbackRedirectUrl="/admin"
        appearance={clerkAppearance}
      />
    </AuthShell>
  )
}
