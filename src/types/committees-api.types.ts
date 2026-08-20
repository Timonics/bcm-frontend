/**
 * committees-api.types.ts
 * Live API contracts from http://109.123.252.164:3009/api-json
 * Source snapshot: docs/api/openapi.json
 */

export type ApiProjectStatus = "active" | "planned" | "completed" | "archived";
export type ApiProjectType =
  | "Evangelism"
  | "Worship"
  | "Education"
  | "Infrastructure"
  | "Welfare"
  | "Youth"
  | "Program"
  | "Event"
  | "Construction"
  | "Outreach"
  | "General";

export interface ProjectOverviewResponseDto {
  id: string;
  name: string;
  projectType: ApiProjectType;
  year: number;
  description?: string;
  startDate: string;
  endDate?: string;
  status: ApiProjectStatus;
  committeeSize: number;
  leadershipCount: number;
  leadershipAlerts: number;
  progressPercent?: number;
  updatedAt: string;
}

export interface ProjectDetailResponseDto {
  id: string;
  name: string;
  projectType: ApiProjectType;
  year: number;
  description?: string;
  startDate: string;
  endDate?: string;
  status: ApiProjectStatus;
  committeeSize: number;
  leadershipCount: number;
  leadershipAlerts: number;
  updatedAt: string;
}

export interface CommitteeOverviewStatsDto {
  activeProjects: number;
  committeesThisYear: number;
  totalCommitteeMembers: number;
  archivedProjects: number;
}

export interface CreateProjectDto {
  name: string;
  projectType: ApiProjectType;
  year: number;
  description?: string;
  startDate: string;
  endDate?: string;
  status?: ApiProjectStatus;
}

export interface UpdateProjectDto {
  name?: string;
  projectType?: ApiProjectType;
  year?: number;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: ApiProjectStatus;
}

export interface AddCommitteeMemberDto {
  memberId: string;
  startDate?: string;
}

export interface CommitteeCompositionRowDto {
  assignmentId: string;
  memberId: string;
  memberName: string;
  memberEmail?: string;
  projectId: string;
  projectName: string;
  projectType: string;
  role: string;
  bandName?: string;
  unitName?: string;
  startDate: string;
  endDate?: string;
  daysServed: number;
  status: string;
}

export interface ProjectsQueryParams {
  search?: string;
  year?: number;
  projectType?: ApiProjectType;
  status?: ApiProjectStatus;
  page?: number;
  limit?: number;
}

// Backwards-compatible aliases for existing code
export type ApiProject = ProjectOverviewResponseDto;
export type ProjectsApiResponse = ProjectOverviewResponseDto[];
export type CommitteeStatsResponse = CommitteeOverviewStatsDto;
export type CreateProjectPayload = CreateProjectDto;
export type UpdateProjectPayload = UpdateProjectDto;
