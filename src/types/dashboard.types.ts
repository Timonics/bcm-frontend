export interface DashboardOverview {
  totalMembers: number;
  activeMembers: number;
  activeBands: number;
  leadershipRoles: number;
  averageAttendance: number;
}

export interface ActiveMembersCount {
  today: number;
  thisWeek: number;
}

export interface RecentActivityItem {
  type: string;          // e.g., "member_added", "leadership_change", etc.
  title: string;
  description: string;
  count: number;
  createdAt: string;     // ISO date string
}