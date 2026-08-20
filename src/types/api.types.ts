// src/types/api.types.ts
// Centralized API contracts derived from the live BCM Swagger spec.
// Source: http://109.123.252.164:3009/api-json
// Regenerate from docs/api/openapi.json as endpoints are added.

/**
 * Flat envelope — every field is optional so existing services can keep
 * reading `response.success` / `response.data` / `response.message` without
 * narrowing the union. Future phases can swap to a discriminated union.
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  status: number;
  errors?: Record<string, string[]> | null;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
// Backend's LoginDto accepts a free-form `role` string (Swagger example: "Super Admin").
// We keep this as a soft union for UI/defaults but accept any string at the API layer.
export type UserRole = "Super Admin" | "Admin" | "Leadership" | "Viewer" | (string & {});

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface VerifyOtpPayload {
  email: string;
  otpCode: string;
  role: UserRole;
}

export interface User {
  id: string;
  email: string;
  fullName?: string;
  role: UserRole;
  access_token?: string;
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

// ─── Members ──────────────────────────────────────────────────────────────────
export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: "Male" | "Female";
  dateOfBirth?: string;
  maritalStatus?: string;
  occupation?: string;
  address?: string;
  joinedAt?: string;
  status?: "Active" | "Inactive" | "Suspended" | "Overgrown";
  [k: string]: unknown;
}

export interface MemberOverview {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  overgrown: number;
  male?: number;
  female?: number;
  [k: string]: unknown;
}

// ─── Attendance ───────────────────────────────────────────────────────────────
export type AttendanceMode = "Manual" | "QuickCount" | "QR" | "Self";
export type AttendanceMarkingMode = "Manual" | "Automatic";
export type AttendanceStatus = "Draft" | "Pending" | "Verified" | "Closed";

export interface AttendanceSession {
  id: string;
  title: string;
  sessionType: string;
  sessionDate: string;
  attendanceMode?: AttendanceMode;
  markingMode?: AttendanceMarkingMode;
  description?: string;
  status: AttendanceStatus;
  totalCount?: number;
  adultCount?: number;
  youthCount?: number;
  childrenCount?: number;
  firstTimersCount?: number;
  [k: string]: unknown;
}

// ─── Bands / Units ────────────────────────────────────────────────────────────
export interface OrgNode {
  id: string;
  name: string;
  description?: string;
  category?: string;
  status?: string;
  coordinator?: string;
  totalMembers?: number;
  activeMembers?: number;
  inactiveMembers?: number;
  [k: string]: unknown;
}

// ─── Committees (projects) ────────────────────────────────────────────────────
export interface CommitteeProject {
  id: string;
  name: string;
  description?: string;
  year?: number;
  type?: string;
  status?: "Active" | "Completed" | "Archived";
  startDate?: string;
  endDate?: string;
  membersCount?: number;
  [k: string]: unknown;
}

// ─── Leadership ───────────────────────────────────────────────────────────────
export interface LeadershipRole {
  id: string;
  name: string;
  description?: string;
  category?: string;
  scope?: "Global" | "Contextual" | "Local" | "District";
  requiresTenure?: boolean;
  tenureValue?: number;
  tenureUnit?: "Months" | "Years";
  [k: string]: unknown;
}

export interface LeadershipAssignment {
  id: string;
  roleId: string;
  roleName?: string;
  memberId: string;
  memberName?: string;
  scope?: string;
  contextLabel?: string;
  startDate?: string;
  endDate?: string;
  status?: "Active" | "Due" | "Vacant" | "Expired";
  [k: string]: unknown;
}

// ─── Classes ──────────────────────────────────────────────────────────────────
export type ClassType = "Pre-Youth" | "Baptismal" | "ETS";
export type BatchStatus = "NotStarted" | "InProgress" | "Completed" | "Archived";

export interface ClassBatch {
  id: string;
  type: ClassType;
  identifier: string; // e.g. "BCJAN2026"
  month: number;
  year: number;
  capacity: number;
  enrolled?: number;
  completionPercent?: number;
  status: BatchStatus;
  startDate?: string;
  endDate?: string;
  leaders?: number;
  graduated?: number;
  [k: string]: unknown;
}

// ─── Departments ──────────────────────────────────────────────────────────────
export interface Department {
  id: string;
  name: string;
  code?: string;
  description?: string;
  category?: string;
  status?: "Active" | "Inactive";
  totalMembers?: number;
  unitsCount?: number;
  [k: string]: unknown;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardOverview {
  totalMembers?: number;
  activeMembers?: number;
  attendanceThisMonth?: number;
  pendingTasks?: number;
  [k: string]: unknown;
}

export interface ActiveMembersCount {
  today: number;
  thisWeek: number;
  thisMonth?: number;
  [k: string]: unknown;
}

export interface RecentActivity {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  type?: string;
  [k: string]: unknown;
}

// ─── Reports ──────────────────────────────────────────────────────────────────
export interface ReportSummary {
  totalMembers?: number;
  activeLeaders?: number;
  activeBandsUnits?: number;
  attendanceRecords?: number;
  [k: string]: unknown;
}

export interface ReportHistoryItem {
  id: string;
  title: string;
  category?: string;
  format?: string;
  generatedAt: string;
  generatedBy?: string;
  [k: string]: unknown;
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export interface SettingsResponse {
  id?: string;
  [k: string]: unknown;
}

// ─── Notifications ────────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  title: string;
  message?: string;
  read?: boolean;
  createdAt?: string;
  link?: string;
  [k: string]: unknown;
}
