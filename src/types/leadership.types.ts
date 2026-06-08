// types/leadership.types.ts

export type LeadershipCategory = 
  | "SIC" | "BAND" | "UNIT" | "CLASS" | "COMMITTEE" | "DEPARTMENT";

export type ScopeEntity = 
  | "CHURCH" | "BAND" | "UNIT" | "CLASS_BATCH" | "PROJECT" | "DEPARTMENT";

export type LeadershipStatus = "active" | "acting" | "ended" | "inactive";
export type StatusBadge = "Active" | "Due" | "Expired" | "Vacant" | "Inactive";

export interface LeadershipRole {
  id: string;
  name: string;                     // e.g., "Chairperson", "Secretary"
  category: LeadershipCategory;
  scopeType: "global" | "contextual";
  singleHolder: boolean;
  requiresTenure: boolean;
  defaultTenureMonths: number;
  allowMultiRolePerMember: boolean;
  description?: string;
  status: "active" | "inactive";
  activeAssignments: number;
  assignments?: LeadershipAssignment[];  // when fetching a single role
  createdAt: string;
}

export interface LeadershipAssignment {
  id: string;
  role: LeadershipRole;
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  scopeEntity: ScopeEntity;
  scopeId: string;                  // e.g., projectId for committees
  scopeName: string;                // e.g., project name
  startDate: string;                // YYYY-MM-DD
  endDate: string;
  leadershipStatus: LeadershipStatus;
  endReason?: string;
  daysUntilExpiry: number;
  statusBadge: StatusBadge;
  createdAt: string;
}

export interface OverviewStats {
  totalActiveLeaders: number;
  rolesExpiringSoon: number;
  vacantPositions: number;
  expiredPositions: number;
}

export interface CreateAssignmentPayload {
  roleTemplateId: string;
  memberId: string;
  scopeEntity: ScopeEntity;
  scopeId: string;
  startDate: string;
  endDate: string;
}

export interface UpdateAssignmentPayload {
  memberId?: string;
  startDate?: string;
  endDate?: string;
  leadershipStatus?: LeadershipStatus;
  endReason?: string;
}