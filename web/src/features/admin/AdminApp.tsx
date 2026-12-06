import { useEffect } from 'react'
import { ClerkProvider } from '@clerk/react'
import { useNavigate } from 'react-router'
import { AdminRoutes } from './AdminRoutes'
import './styles/admin.css'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

export function AdminApp() {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'SIPAT City Admin'
  }, [])

  if (!publishableKey) {
    return (
      <div className="admin-config-error">
        <div className="admin-config-error__panel">
          <p className="admin-eyebrow">Configuration required</p>
          <h1>City Admin is not configured.</h1>
          <p>
            Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> to{' '}
            <code>web/.env</code>, then restart the dev server.
          </p>
        </div>
      </div>
    )
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      <AdminRoutes />
    </ClerkProvider>
  )
}
