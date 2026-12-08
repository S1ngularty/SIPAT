export const SYSTEM_ROLES = {
  ADMIN: "admin",
  USER: "user",
  CITY_ADMIN:"city_admin"
} as const;

export type ROLE_TYPES = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];
