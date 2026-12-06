import type { IconType } from 'react-icons'
import {
  FiFileText,
  FiGrid,
  FiSettings,
  FiUsers,
  FiVolume2,
} from 'react-icons/fi'

export type AdminNavItem = {
  label: string
  to: string
  icon: IconType
  end?: boolean
  badge?: string
}

export const adminNavigation: AdminNavItem[] = [
  { label: 'Dashboard', to: '/admin', icon: FiGrid, end: true },
  { label: 'Users', to: '/admin/users', icon: FiUsers },
  { label: 'Announcements', to: '/admin/announcements', icon: FiVolume2, badge: '3' },
  { label: 'Reports', to: '/admin/reports', icon: FiFileText },
  { label: 'Settings', to: '/admin/settings', icon: FiSettings },
]

const pageTitles: Array<{ path: string; title: string }> = [
  { path: '/admin/users', title: 'Users' },
  { path: '/admin/announcements', title: 'Announcements' },
  { path: '/admin/reports', title: 'Reports' },
  { path: '/admin/settings', title: 'Settings' },
]

export function getAdminPageTitle(pathname: string): string {
  return (
    pageTitles.find((page) => pathname.startsWith(page.path))?.title ??
    'Dashboard'
  )
}
