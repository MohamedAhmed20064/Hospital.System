/**
 * Centralized RBAC Permission Matrix
 * ====================================
 * Single source of truth for all role-based access control.
 * Used by backend route guards and mirrored in frontend sidebar/route config.
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  RECEPTIONIST: 'RECEPTIONIST',
  PHARMACIST: 'PHARMACIST', // Pharmacy Management (Module 12)
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES: Role[] = [ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST, ROLES.PHARMACIST];

/* ------------------------------------------------------------------ */
/*  Per-module permission definitions                                  */
/* ------------------------------------------------------------------ */

export const PERMISSIONS = {
  /* ── Users ─────────────────────────────────────────────────────── */
  users: {
    manage: [ROLES.ADMIN] as Role[],
  },

  /* ── Dataset Analytics ─────────────────────────────────────────── */
  datasetAnalytics: {
    read: [ROLES.ADMIN] as Role[],
  },

  /* ── Integrations ──────────────────────────────────────────────── */
  integrations: {
    manage: [ROLES.ADMIN] as Role[],
  },

  /* ── Patients ──────────────────────────────────────────────────── */
  patients: {
    read: [...ALL_ROLES] as Role[],
    write: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
  },

  /* ── Doctors ───────────────────────────────────────────────────── */
  doctors: {
    read: [...ALL_ROLES] as Role[],
    write: [ROLES.ADMIN] as Role[],
  },

  /* ── Appointments ──────────────────────────────────────────────── */
  appointments: {
    read: [...ALL_ROLES] as Role[],
    create: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    update: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    cancel: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    complete: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
  },

  /* ── Reports ───────────────────────────────────────────────────── */
  reports: {
    read: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    create: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
  },

  /* ── Analytics (basic) ─────────────────────────────────────────── */
  analytics: {
    dashboard: [...ALL_ROLES] as Role[],
    trends: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    peaks: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    batchPredict: [ROLES.ADMIN] as Role[],
  },

  /* ── Advanced Analytics ────────────────────────────────────────── */
  advancedAnalytics: {
    kpis: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    patientFlowRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    patientFlowWrite: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    doctorInsights: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    revenue: [ROLES.ADMIN] as Role[],
    noshowAnalysis: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    snapshotsRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    snapshotsGenerate: [ROLES.ADMIN] as Role[],
  },

  /* ── Security ──────────────────────────────────────────────────── */
  security: {
    accessLogsCreate: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    accessLogsRead: [ROLES.ADMIN] as Role[],
    audit: [ROLES.ADMIN] as Role[],
    roomsRead: [...ALL_ROLES] as Role[],
    roomsWrite: [ROLES.ADMIN] as Role[],
    roomAccessCreate: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    roomAccessRead: [ROLES.ADMIN] as Role[],
  },

  /* ── Inventory ─────────────────────────────────────────────────── */
  inventory: {
    suppliersRead: [...ALL_ROLES] as Role[],
    suppliersWrite: [ROLES.ADMIN] as Role[],
    itemsRead: [...ALL_ROLES] as Role[],
    itemsWrite: [ROLES.ADMIN] as Role[],
    stockRead: [...ALL_ROLES] as Role[],
    stockAdd: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    transactionsRead: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    transactionsCreate: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    purchaseOrdersRead: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    purchaseOrdersCreate: [ROLES.ADMIN] as Role[],
    purchaseOrdersUpdateStatus: [ROLES.ADMIN] as Role[],
  },

  /* ── Communications ────────────────────────────────────────────── */
  communications: {
    send: [...ALL_ROLES] as Role[],
    sendBulk: [ROLES.ADMIN] as Role[],
    list: [...ALL_ROLES] as Role[],
    stats: [ROLES.ADMIN] as Role[],
    conversation: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    read: [...ALL_ROLES] as Role[],
    templatesRead: [...ALL_ROLES] as Role[],
    templatesWrite: [ROLES.ADMIN] as Role[],
  },

  /* ── Evaluations ───────────────────────────────────────────────── */
  evaluations: {
    reviewsCreate: [...ALL_ROLES] as Role[],
    reviewsRead: [...ALL_ROLES] as Role[],
    reviewsUpdate: [ROLES.ADMIN] as Role[],
    reviewsDelete: [ROLES.ADMIN] as Role[],
    peerReviewsCreate: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    peerReviewsRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    performanceRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    performanceRecalculate: [ROLES.ADMIN] as Role[],
    summaryRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
  },

  /* ── Medications ───────────────────────────────────────────────── */
  medications: {
    catalogRead: [...ALL_ROLES] as Role[],
    catalogWrite: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    catalogDelete: [ROLES.ADMIN] as Role[],
    prescriptionsRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    prescriptionsWrite: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    adherenceCreate: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    adherenceRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    historyRead: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
  },

  /* ── Finance ───────────────────────────────────────────────────── */
  finance: {
    invoicesRead: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    invoicesWrite: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    invoicesDelete: [ROLES.ADMIN] as Role[],
    paymentsRead: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    paymentsCreate: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    paymentsUpdateStatus: [ROLES.ADMIN] as Role[],
    claimsRead: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    claimsCreate: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
    claimsUpdate: [ROLES.ADMIN] as Role[],
    revenue: [ROLES.ADMIN] as Role[],
  },

  /* ── Employees ─────────────────────────────────────────────────── */
  employees: {
    read: [ROLES.ADMIN] as Role[],
    write: [ROLES.ADMIN] as Role[],
    attendanceRecord: [ROLES.ADMIN] as Role[],
    attendanceRead: [ROLES.ADMIN] as Role[],
    shiftsRead: [ROLES.ADMIN] as Role[],
    shiftsWrite: [ROLES.ADMIN] as Role[],
  },

  /* ── Notifications ─────────────────────────────────────────────── */
  notifications: {
    create: [ROLES.ADMIN] as Role[],
    read: [...ALL_ROLES] as Role[],
    bulk: [ROLES.ADMIN] as Role[],
    updateStatus: [ROLES.ADMIN] as Role[],
    templatesRead: [...ALL_ROLES] as Role[],
    templatesWrite: [ROLES.ADMIN] as Role[],
    preferences: [...ALL_ROLES] as Role[],
  },

  /* ── Prescriptions ─────────────────────────────────────────────── */
  prescriptions: {
    create: [ROLES.ADMIN, ROLES.DOCTOR] as Role[],
    read: [ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST] as Role[],
    delete: [ROLES.ADMIN] as Role[],
  },

  /* ── Room Management (Module 11) ───────────────────────────────── */
  rooms: {
    read: [...ALL_ROLES] as Role[],
    write: [ROLES.ADMIN] as Role[],
    assign: [ROLES.ADMIN, ROLES.RECEPTIONIST] as Role[],
  },

  /* ── Internal Messages ─────────────────────────────────────────── */
  internalMessages: {
    access: [...ALL_ROLES] as Role[],
    send: [...ALL_ROLES] as Role[],
  },

  /* ── Pharmacy Management (Module 12) ───────────────────────────── */
  pharmacy: {
    drugsRead: [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR] as Role[],
    drugsWrite: [ROLES.ADMIN, ROLES.PHARMACIST] as Role[],
    drugsDelete: [ROLES.ADMIN] as Role[],
    prescriptionsRead: [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR] as Role[],
    prescriptionsWrite: [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR] as Role[],
    dispense: [ROLES.ADMIN, ROLES.PHARMACIST] as Role[],
    stats: [ROLES.ADMIN, ROLES.PHARMACIST] as Role[],
  },
} as const;

/* ------------------------------------------------------------------ */
/*  Sidebar / Route visibility (for frontend mirror)                   */
/* ------------------------------------------------------------------ */

export const SIDEBAR_PERMISSIONS: Record<string, Role[]> = {
  dashboard: [...ALL_ROLES],
  patients: [...ALL_ROLES],
  doctors: [...ALL_ROLES],
  appointments: [...ALL_ROLES],
  prescriptions: [ROLES.ADMIN, ROLES.DOCTOR],
  rooms: [...ALL_ROLES], // Room Management (Module 11)
  pharmacy: [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR], // Pharmacy Management (Module 12)
  messages: [...ALL_ROLES],
  'help-center': [...ALL_ROLES], // Help Center
  reports: [ROLES.ADMIN, ROLES.DOCTOR],
  'dataset-analytics': [ROLES.ADMIN],
  users: [ROLES.ADMIN],
  settings: [...ALL_ROLES],
};

export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  '/dashboard': [...ALL_ROLES],
  '/dashboard/patients': [...ALL_ROLES],
  '/dashboard/doctors': [...ALL_ROLES],
  '/dashboard/appointments': [...ALL_ROLES],
  '/dashboard/prescriptions': [ROLES.ADMIN, ROLES.DOCTOR],
  '/dashboard/rooms': [...ALL_ROLES], // Room Management (Module 11)
  '/dashboard/pharmacy': [ROLES.ADMIN, ROLES.PHARMACIST, ROLES.DOCTOR], // Pharmacy Management (Module 12)
  '/dashboard/messages': [...ALL_ROLES],
  '/dashboard/help-center': [...ALL_ROLES], // Help Center
  '/dashboard/reports': [ROLES.ADMIN, ROLES.DOCTOR],
  '/dashboard/dataset-analytics': [ROLES.ADMIN],
  '/dashboard/users': [ROLES.ADMIN],
  '/dashboard/settings': [...ALL_ROLES],
};
