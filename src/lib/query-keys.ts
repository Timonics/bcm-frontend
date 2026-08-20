// src/lib/query-keys.ts
// One source of truth for React Query keys.
// Pattern: ['module', 'entity', ...scope]
// Every hook that reads/writes the same entity must compose keys from here.

export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },

  dashboard: {
    overview: () => ["dashboard", "overview"] as const,
    activeMembers: () => ["dashboard", "active-members"] as const,
    recentActivity: () => ["dashboard", "recent-activity"] as const,
  },

  members: {
    all: () => ["members"] as const,
    list: (filters: Record<string, unknown>) =>
      ["members", "list", filters] as const,
    detail: (id: string) => ["members", "detail", id] as const,
    overview: () => ["members", "overview"] as const,
  },

  bands: {
    all: () => ["bands"] as const,
    list: (filters: Record<string, unknown>) =>
      ["bands", "list", filters] as const,
    detail: (id: string) => ["bands", "detail", id] as const,
    overview: () => ["bands", "overview"] as const,
    members: (id: string) => ["bands", "members", id] as const,
    leadership: (id: string) => ["bands", "leadership", id] as const,
  },

  units: {
    all: () => ["units"] as const,
    list: (filters: Record<string, unknown>) =>
      ["units", "list", filters] as const,
    detail: (id: string) => ["units", "detail", id] as const,
    overview: () => ["units", "overview"] as const,
    members: (id: string) => ["units", "members", id] as const,
    leadership: (id: string) => ["units", "leadership", id] as const,
  },

  departments: {
    all: () => ["departments"] as const,
    list: (filters: Record<string, unknown>) =>
      ["departments", "list", filters] as const,
    detail: (id: string) => ["departments", "detail", id] as const,
    overview: () => ["departments", "overview"] as const,
    members: (id: string) => ["departments", "members", id] as const,
    leadership: (id: string) => ["departments", "leadership", id] as const,
    childUnits: (id: string) => ["departments", "units", id] as const,
  },

  classes: {
    all: () => ["classes"] as const,
    list: (type: "PREYOUTH" | "BAPTISMAL" | "ETS", filters: Record<string, unknown>) =>
      ["classes", type, "list", filters] as const,
    detail: (type: "PREYOUTH" | "BAPTISMAL" | "ETS", id: string) =>
      ["classes", type, "detail", id] as const,
    overview: (type: "PREYOUTH" | "BAPTISMAL" | "ETS") =>
      ["classes", type, "overview"] as const,
  },

  attendance: {
    all: () => ["attendance"] as const,
    sessions: (filters: Record<string, unknown>) =>
      ["attendance", "sessions", filters] as const,
    session: (id: string) => ["attendance", "sessions", id] as const,
    reports: (filters: Record<string, unknown>) =>
      ["attendance", "reports", filters] as const,
  },

  committees: {
    all: () => ["committees"] as const,
    list: (filters: Record<string, unknown>) =>
      ["committees", "list", filters] as const,
    details: () => ["committees", "detail"] as const,
    detail: (id: string) => ["committees", "detail", id] as const,
    overview: () => ["committees", "overview"] as const,
    members: (id: string) => ["committees", "members", id] as const,
    composition: () => ["committees", "reports", "composition"] as const,
    leadershipParticipation: () =>
      ["committees", "reports", "leadership-participation"] as const,
  },

  leadership: {
    all: () => ["leadership"] as const,
    overview: () => ["leadership", "overview"] as const,
    roles: (filters: Record<string, unknown>) =>
      ["leadership", "roles", filters] as const,
    role: (id: string) => ["leadership", "roles", id] as const,
    assignments: (filters: Record<string, unknown>) =>
      ["leadership", "assignments", filters] as const,
    assignment: (id: string) => ["leadership", "assignments", id] as const,
  },

  reports: {
    overview: () => ["reports", "overview"] as const,
    history: () => ["reports", "history"] as const,
  },

  settings: {
    general: () => ["settings", "general"] as const,
    attendance: () => ["settings", "attendance"] as const,
    attendanceRules: () => ["settings", "attendance-rules"] as const,
    bandOvergrowth: () => ["settings", "band-overgrowth"] as const,
    leadershipTenure: () => ["settings", "leadership-tenure"] as const,
    membershipRules: () => ["settings", "membership-rules"] as const,
    notificationRules: () => ["settings", "notification-rules"] as const,
  },

  notifications: {
    all: () => ["notifications"] as const,
    list: (filters: Record<string, unknown>) =>
      ["notifications", "list", filters] as const,
    unreadCount: () => ["notifications", "unread-count"] as const,
  },
};
