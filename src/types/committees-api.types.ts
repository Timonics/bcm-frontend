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

export type ApiProjectStatus = "active" | "planned" | "completed" | "archived";

export interface ApiProject {
  id: string;
  name: string;               // API uses `name`, UI uses `projectName`
  projectType: ApiProjectType;
  year: number;
  description?: string;
  startDate: string;          // YYYY-MM-DD
  endDate?: string;
  status: ApiProjectStatus;
  committeeSize: number;      // number of members
  leadershipCount: number;
  leadershipAlerts: number;
  progressPercent: number;
  updatedAt: string;
}

export interface ProjectsApiResponse {
  data: ApiProject[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProjectsQueryParams {
  search?: string;
  year?: number;
  projectType?: ApiProjectType;
  status?: ApiProjectStatus;
  page?: number;
  limit?: number;
}

export interface CommitteeStatsResponse {
  activeProjects: number;
  committeesThisYear: number;
  totalCommitteeMembers: number;
  archivedProjects: number;
}

export interface CreateProjectPayload {
  name: string;
  projectType: ApiProjectType;
  year: number;
  description?: string;
  startDate: string;
  endDate?: string;
  status: ApiProjectStatus;
}

export type UpdateProjectPayload = Partial<CreateProjectPayload>;