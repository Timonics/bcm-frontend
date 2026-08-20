/**
 * classes-api.types.ts — Live API contracts from http://109.123.252.164:3009/api-json
 */

export type ClassType = "PREYOUTH" | "BAPTISMAL" | "ETS";
export type ClassTypeLabel = "Pre-Youth" | "Baptismal" | "ETS";
export type Intake = "JAN" | "AUG" | "ANNUAL";
export type EnrollmentStatus = "enrolled" | "approved" | "failed" | "rolled_over";
export type GraduationStatus = "ready" | "not_ready";
export type BatchStatus =
  | "not_started"
  | "started"
  | "completed"
  | "open"
  | "closed"
  | "archived";
export type ClassMemberSource = "import" | "manual" | "auto_migrate";
export type ClassLeadershipRole =
  | "class_coordinator"
  | "assistant_coordinator"
  | "secretary";
export type ClassLeadershipStatus = "active" | "acting" | "ended";

// ─── Overview (list) ────────────────────────────────────────────────────────
export interface ClassBatchOverviewDto {
  id: string;
  batchCode: string;
  classType: ClassType;
  status: BatchStatus;
  year: number;
  intake: Intake;
  startDate: string;
  endDate: string;
  membersEnrolled: number;
  maxCapacity: number;
  completionProgress: number;
  readinessStatus?: string;
  coordinatorName?: string;
  averageAttendance?: number;
  leadershipCount?: number;
  readyForGraduation?: number;
  totalGraduated?: number;
  pendingApprovals?: number;
  bandEligible?: number;
}

// ─── Detail ─────────────────────────────────────────────────────────────────
export interface ClassBatchLeadershipDto {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate?: string;
  email?: string;
  phone?: string;
  status: ClassLeadershipStatus;
}

export interface ClassBatchMemberDto {
  id: string;
  memberId: string;
  name: string;
  gender: string;
  age?: number;
  enrolledAt: string;
  enrollmentSource?: string;
  attendance?: string;
  attendancePercentage?: number;
  enrollmentStatus: EnrollmentStatus;
  graduationStatus?: GraduationStatus;
  attemptNo?: number;
  bandEligible?: boolean;
}

export interface ClassBatchDetailDto {
  id: string;
  batchCode: string;
  classType: ClassType;
  classTypeName: string;
  status: BatchStatus;
  year: number;
  intake: Intake;
  startDate: string;
  endDate: string;
  description?: string;
  totalMembers: number;
  activeMembers: number;
  readyForGraduation?: number;
  genderDistribution?: any;
  averageAttendance?: number;
  completionProgress: number;
  leadership: ClassBatchLeadershipDto[];
  graduationReadiness?: any;
  members: ClassBatchMemberDto[];
  pendingApprovals: number;
  approved: number;
  bandEligible: number;
  totalGraduated: number;
}

// ─── Stats ──────────────────────────────────────────────────────────────────
export interface ClassOverviewResponseDto {
  activeBatches: number;
  membersInClasses: number;
  readyForGraduation: number;
  pendingApprovals: number;
}

// ─── Payloads ──────────────────────────────────────────────────────────────
export interface CreateClassBatchDto {
  /**
   * Class type. The backend sets this automatically based on the URL
   * path (e.g. POST /classes/baptismal/batches), but the type is still
   * part of the schema. Marked optional so callers don't have to pass it.
   */
  classTypeCode?: ClassType;
  year: number;
  intake: Intake;
  startDate?: string;
  endDate?: string;
  description?: string;
  maxCapacity?: number;
  systemGenerated?: boolean;
}

export interface UpdateClassBatchDto {
  classTypeCode?: ClassType;
  year?: number;
  intake?: Intake;
  startDate?: string;
  endDate?: string;
  description?: string;
  maxCapacity?: number;
  systemGenerated?: boolean;
  status?: BatchStatus;
}

export interface UpdateBatchStatusDto {
  status: BatchStatus;
}

export interface AddClassMemberDto {
  memberId: string;
  source?: ClassMemberSource;
}

export interface UpdateEnrollmentStatusDto {
  enrollmentStatus?: EnrollmentStatus;
  graduationStatus?: GraduationStatus;
  bandEligible?: boolean;
  sessionsAttended?: number;
  totalSessions?: number;
}

export interface ApproveEnrollmentDto {
  memberIds?: string[];
  enrollmentIds?: string[];
  action: "approve" | "fail" | "approve_all" | "fail_all";
}

export interface AssignClassLeadershipDto {
  memberId: string;
  role: ClassLeadershipRole;
  startDate?: string;
  endDate?: string;
}
