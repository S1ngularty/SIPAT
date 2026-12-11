export type AdminRole = 'user' | 'admin' | 'city_admin'

export type AdminProfileLocation = {
  province?: string
  municipality?: string
  barangay?: string
}

export type AdminProfile = {
  id: string
  clerkId: string
  email?: string
  name: string
  role: AdminRole | string
  phoneNumber?: string
  farmLocation?: AdminProfileLocation
  isActive: boolean
  lastLoginAt?: string
  createdAt?: string
  updatedAt?: string
}

export type UpdateAdminProfileInput = {
  name?: string
  phoneNumber?: string
  farmLocation?: AdminProfileLocation
}

/** Roles that are allowed to open the city admin workspace. */
export const CITY_ADMIN_ROLES: ReadonlyArray<AdminRole> = ['admin', 'city_admin']

export function canAccessCityAdmin(role: string | undefined): boolean {
  return role ? (CITY_ADMIN_ROLES as ReadonlyArray<string>).includes(role) : false
}

export type AdminOutletContext = {
  profile: AdminProfile
  updateProfile: (profile: AdminProfile) => void
}
