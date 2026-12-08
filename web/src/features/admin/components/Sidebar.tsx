import { useCallback, useState } from 'react'
import { useClerk } from '@clerk/react'
import { NavLink, useNavigate } from 'react-router'
import { FiLogOut, FiX } from 'react-icons/fi'
import { BrandMark } from '@/shared/components/ui/BrandMark'
import { adminNavigation } from '../navigation'
import type { AdminProfile } from '../types'
import './Sidebar.css'

type SidebarProps = {
  open: boolean
  onClose: () => void
  profile: AdminProfile
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return 'SA'
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function Sidebar({ open, onClose, profile }: SidebarProps) {
  const { signOut } = useClerk()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = useCallback(async () => {
    setSigningOut(true)

    try {
      await signOut()
      navigate('/admin/sign-in', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }, [navigate, signOut])

  const displayName = profile.name || 'City administrator'
  const roleLabel =
    profile.role === 'city_admin' ? 'City administrator' : 'Administrator'

  return (
    <aside
      id="admin-sidebar"
      className={`admin-sidebar${open ? ' is-open' : ''}`}
      aria-label="City admin navigation"
    >
      <div className="admin-sidebar__head">
        <NavLink className="admin-sidebar__brand" to="/admin" onClick={onClose}>
          <span className="admin-sidebar__logo">
            <BrandMark className="admin-sidebar__mark" />
          </span>
          <span className="admin-sidebar__wordmark">
            <strong>SIPAT</strong>
            <span>City Admin</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="admin-sidebar__close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <FiX aria-hidden="true" />
        </button>
      </div>

      <nav className="admin-sidebar__nav" aria-label="Workspace">
        <p className="admin-sidebar__label">Workspace</p>
        <ul>
          {adminNavigation.map((item) => {
            const Icon = item.icon

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `admin-sidebar__link${isActive ? ' is-active' : ''}`
                  }
                >
                  <Icon className="admin-sidebar__icon" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="admin-sidebar__badge">{item.badge}</span>
                  ) : null}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="admin-sidebar__foot">
        <div className="admin-sidebar__user">
          <span className="admin-sidebar__avatar" aria-hidden="true">
            {getInitials(displayName)}
          </span>
          <span className="admin-sidebar__user-copy">
            <strong>{displayName}</strong>
            <span>{profile.email ?? roleLabel}</span>
          </span>
        </div>

        <button
          type="button"
          className="admin-sidebar__signout"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <FiLogOut aria-hidden="true" />
          <span>{signingOut ? 'Signing out…' : 'Log out'}</span>
        </button>
      </div>
    </aside>
  )
}
