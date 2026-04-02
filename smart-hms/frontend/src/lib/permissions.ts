/**
 * Frontend Permission Configuration
 * ===================================
 * Mirrors backend `config/permissions.ts`.
 * Used by Sidebar (navigation visibility) and ProtectedRoute (page-level guards).
 *
 * NOTE: Frontend guards are *cosmetic* — the backend enforces the real restrictions.
 *       This config simply hides UI elements the user cannot access.
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  RECEPTIONIST: 'RECEPTIONIST',
  PHARMACIST: 'PHARMACIST', // Pharmacy Management (Module 12)
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES: Role[] = [ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST, ROLES.PHARMACIST];

/**
 * Sidebar item visibility — keys match the `navItems` identifiers.
 * If a key is missing, the item is visible to all roles.
 */
export const SIDEBAR_PERMISSIONS: Record<string, Role[]> = {
  dashboard: [...ALL_ROLES],
  patients: [...ALL_ROLES],
  doctors: [...ALL_ROLES],
  appointments: [...ALL_ROLES],
  reports: [ROLES.ADMIN, ROLES.DOCTOR],
  messages: [...ALL_ROLES],
  prescriptions: [ROLES.ADMIN, ROLES.DOCTOR],
  rooms: [...ALL_ROLES], // Room Management (Module 11)
  pharmacy: [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR], // Pharmacy Management (Module 12)
  'help-center': [...ALL_ROLES], // Help Center
  'dataset-analytics': [ROLES.ADMIN],
  users: [ROLES.ADMIN],
  settings: [...ALL_ROLES],
};

/**
 * Route-level access — used by <ProtectedRoute allowedRoles={...}>.
 * Keys are the React Router paths (relative to /dashboard).
 */
export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  '/dashboard': [...ALL_ROLES],
  '/dashboard/patients': [...ALL_ROLES],
  '/dashboard/doctors': [...ALL_ROLES],
  '/dashboard/appointments': [...ALL_ROLES],
  '/dashboard/reports': [ROLES.ADMIN, ROLES.DOCTOR],
  '/dashboard/messages': [...ALL_ROLES],
  '/dashboard/prescriptions': [ROLES.ADMIN, ROLES.DOCTOR],
  '/dashboard/rooms': [...ALL_ROLES], // Room Management (Module 11)
  '/dashboard/pharmacy': [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR], // Pharmacy Management (Module 12)
  '/dashboard/help-center': [...ALL_ROLES], // Help Center
  '/dashboard/dataset-analytics': [ROLES.ADMIN],
  '/dashboard/users': [ROLES.ADMIN],
  '/dashboard/settings': [...ALL_ROLES],
};

/**
 * Helper — check if a role can access a given route.
 */
export function canAccess(role: string | undefined, path: string): boolean {
  if (!role) return false;
  const allowed = ROUTE_PERMISSIONS[path];
  if (!allowed) return true; // route not in map → visible to all
  return allowed.includes(role as Role);
}
