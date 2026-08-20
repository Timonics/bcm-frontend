/**
 * leadership-api.types.ts — Live API contracts from http://109.123.252.164:3009/api-json
 */

export type LeadershipCategory = "SIC" | "BAND" | "UNIT" | "CLASS" | "COMMITTEE" | "DEPARTMENT";
export type LeadershipScopeType = "global" | "contextual";
export type LeadershipScopeEntity =
  | "CHURCH"
  | "BAND"
  | "UNIT"
  | "CLASS_BATCH"
  | "PROJECT"
  | "DEPARTMENT";
export type LeadershipAssignmentStatus = "active" | "acting" | "ended" | "inactive";
export type LeadershipAssignmentEndReason =
  | "expiry"
  | "replaced"
  | "resigned"
  | "suspended";
export type LeadershipStatusBadge = "Active" | "Due" | "Expired" | "Vacant" | "Inactive";
export type LeadershipRoleStatus = "active" | "disabled";

// ─── Overview ───────────────────────────────────────────────────────────────
export interface LeadershipOverviewResponseDto {
  totalActiveLeaders: number;
  rolesExpiringSoon: number;
  vacantPositions: number;
  expiredPositions: number;
}

// ─── Role templates ────────────────────────────────────────────────────────
export interface LeadershipRoleResponseDto {
  id: string;
  name: string;
  category: LeadershipCategory;
  scopeType: LeadershipScopeType;
  singleHolder: boolean;
  requiresTenure: boolean;
  defaultTenureMonths?: number;
  allowMultiRolePerMember: boolean;
  description?: string;
  status: LeadershipRoleStatus;
  activeAssignments?: number;
  assignments?: any[];
  createdAt: string;
}

// ─── Assignment ────────────────────────────────────────────────────────────
export interface LeadershipRoleRef {
  id: string;
  name: string;
  category?: LeadershipCategory;
  scopeType?: LeadershipScopeType;
}

export interface LeadershipAssignmentResponseDto {
  id: string;
  role: LeadershipRoleRef;
  memberId: string;
  memberName: string;
  memberEmail?: string;
  memberPhone?: string;
  scopeEntity: LeadershipScopeEntity;
  scopeId?: string;
  scopeName?: string;
  startDate: string;
  endDate?: string;
  leadershipStatus: LeadershipAssignmentStatus;
  endReason?: LeadershipAssignmentEndReason;
  daysUntilExpiry: number;
  statusBadge: LeadershipStatusBadge;
  createdAt: string;
}

// ─── Payloads ──────────────────────────────────────────────────────────────
export interface CreateLeadershipRoleDto {
  name: string;
  category: LeadershipCategory;
  scopeType: LeadershipScopeType;
  singleHolder?: boolean;
  requiresTenure?: boolean;
  defaultTenureMonths?: number;
  allowMultiRolePerMember?: boolean;
}

export interface UpdateLeadershipRoleDto {
  name?: string;
  category?: LeadershipCategory;
  scopeType?: LeadershipScopeType;
  singleHolder?: boolean;
  requiresTenure?: boolean;
  defaultTenureMonths?: number;
  allowMultiRolePerMember?: boolean;
  status?: LeadershipRoleStatus;
}

export interface AssignLeadershipDto {
  roleTemplateId: string;
  memberId: string;
  scopeEntity: LeadershipScopeEntity;
  scopeId?: string;
  startDate?: string;
  endDate?: string;
}

export interface UpdateLeadershipAssignmentDto {
  memberId?: string;
  startDate?: string;
  endDate?: string;
  leadershipStatus?: LeadershipAssignmentStatus;
  endReason?: LeadershipAssignmentEndReason;
}

export interface LeadershipAssignmentsListParams {
  search?: string;
  category?: LeadershipCategory;
  scopeEntity?: LeadershipScopeEntity;
  scopeId?: string;
  leadershipStatus?: LeadershipAssignmentStatus;
  statusBadge?: LeadershipStatusBadge;
  page?: number;
  limit?: number;
}
