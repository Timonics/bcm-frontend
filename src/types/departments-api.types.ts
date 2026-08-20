/**
 * departments-api.types.ts — Live API contracts from http://109.123.252.164:3009/api-json
 */

export type DepartmentCategory =
  | "Ministry"
  | "Administrative"
  | "Support"
  | "Outreach";

export type DepartmentStatus = "active" | "archived";
export type DepartmentLeadershipStatus = "active" | "acting" | "inactive";

// ─── Overview (list) ───────────────────────────────────────────────────────
export interface DepartmentOverviewResponseDto {
  id: string;
  name: string;
  category: DepartmentCategory;
  description?: string;
  status: DepartmentStatus;
  totalMembers: number;
  unitsCount: number;
  headOfDepartment?: string;
  leadershipAlerts: number;
  updatedAt: string;
}

// ─── Detail ─────────────────────────────────────────────────────────────────
export interface HeadOfDepartmentInfoDto {
  name: string;
  email?: string;
  phone?: string;
}

export interface DepartmentDetailResponseDto {
  id: string;
  name: string;
  category: DepartmentCategory;
  description?: string;
  status: DepartmentStatus;
  headOfDepartment?: HeadOfDepartmentInfoDto | null;
  meetingDay?: string;
  meetingTime?: string;
  foundedDate?: string;
  maxUnits?: number;
  totalMembers: number;
  activeMembers: number;
  unitsCount: number;
  leadershipCount: number;
  leadershipAlerts: number;
  updatedAt: string;
}

// ─── Members ───────────────────────────────────────────────────────────────
export interface DepartmentMemberResponseDto {
  id: string;
  name: string;
  gender?: string;
  age?: number;
  email?: string;
  phone?: string;
  attendancePercent?: number;
  status: string;
  unitName?: string;
}

// ─── Leadership ────────────────────────────────────────────────────────────
export interface DepartmentLeadershipResponseDto {
  id: string;
  name: string;
  role: string;
  status: DepartmentLeadershipStatus;
  endDate?: string;
  daysUntilExpiry?: number;
}

// ─── Units (sub-tab on department detail) ──────────────────────────────────
export interface DepartmentUnitResponseDto {
  id: string;
  name: string;
  code?: string;
  status: string;
  leader?: string;
  memberCount: number;
  alerts: number;
}

// ─── Stats ──────────────────────────────────────────────────────────────────
export interface DepartmentOverviewStatsDto {
  totalDepartments: number;
  activeDepartments: number;
  totalUnits: number;
  totalMembers: number;
  withAlerts: number;
}

// ─── Payloads ───────────────────────────────────────────────────────────────
export interface CreateDepartmentDto {
  name: string;
  category: DepartmentCategory;
  description: string;
  headOfDepartmentId?: string;
  meetingDay?: string;
  meetingTime?: string;
  status?: DepartmentStatus;
  foundedDate?: string;
  maxUnits?: number;
}

export interface UpdateDepartmentDto {
  name?: string;
  category?: DepartmentCategory;
  headOfDepartmentId?: string;
  description?: string;
  meetingDay?: string;
  meetingTime?: string;
  status?: DepartmentStatus;
  foundedDate?: string;
  maxUnits?: number;
}

export interface AddDepartmentMemberDto {
  memberId: string;
  unitId: string;
}
