import { useEffect, useState } from 'react'
import { Outlet, useLocation, useOutletContext } from 'react-router'
import { FiCalendar, FiMapPin, FiMenu } from 'react-icons/fi'
import { getAdminPageTitle } from './navigation'
import type { AdminOutletContext } from './types'
import { Sidebar } from './components/Sidebar'
import './AdminLayout.css'

const todayLabel = new Intl.DateTimeFormat('en-PH', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date())

export function AdminLayout() {
  const { profile, updateProfile } = useOutletContext<AdminOutletContext>()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const cityLabel = profile.farmLocation?.municipality?.trim() || 'City not set'

  useEffect(() => {
    if (!sidebarOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        profile={profile}
      />

      <button
        type="button"
        className={`admin-scrim${sidebarOpen ? ' is-visible' : ''}`}
        aria-label="Close navigation"
        onClick={() => setSidebarOpen(false)}
      />

      <div className="admin-frame">
        <header className="admin-topbar">
          <div className="admin-topbar__start">
            <button
              type="button"
              className="admin-topbar__menu"
              aria-label="Open navigation"
              aria-controls="admin-sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu aria-hidden="true" />
            </button>

            <p className="admin-topbar__crumb">
              <span>City Admin</span>
              <span aria-hidden="true">/</span>
              <strong>{getAdminPageTitle(location.pathname)}</strong>
            </p>
          </div>

          <div className="admin-topbar__meta">
            <span className="admin-topbar__chip">
              <FiMapPin aria-hidden="true" />
              {cityLabel}
            </span>
            <span className="admin-topbar__date">
              <FiCalendar aria-hidden="true" />
              {todayLabel}
            </span>
          </div>
        </header>

        <main id="admin-main" className="admin-main">
          <Outlet context={{ profile, updateProfile }} />
        </main>
      </div>
    </div>
  )
}
