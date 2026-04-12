/**
 * committees.types.ts
 *
 * Type definitions for the Committee Management module.
 * Includes project/committee types, statuses, and filters.
 */

export type ProjectType =
  | "Evangelism"
  | "Worship"
  | "Education"
  | "Infrastructure"
  | "Welfare"
  | "Youth"
  | "General"
  | "Program"
  | "Event"
  | "Construction"
  | "Outreach";

export type ProjectStatus = "Active" | "Completed" | "Planned";

export type LeadershipRole = "Chairperson" | "Secretary" | "Coordinator";
export type LeadershipStatus = "Active" | "Expiring Soon" | "Expired";
export type CommitteeMemberStatus = "Active" | "Inactive" | "Expiring Soon" | "Expired";
export type HistoryActionType =
  | "member_added"
  | "member_removed"
  | "status_change"
  | "project_updated"
  | "milestone_achieved"
  | "leadership_assigned"
  | "leadership_ended";

export interface Project {
  id: string;
  projectName: string;
  projectType: ProjectType;
  year: number;
  committeeSize: number;
  status: ProjectStatus;
  startDate: string;
  endDate?: string;
  description?: string;
  progress?: number;
  completedDate?: string;
}

export interface ProjectFilters {
  search?: string;
  year?: string;
  status?: ProjectStatus | "all";
  projectType?: ProjectType | "all";
}

export interface ProjectsStats {
  activeProjects: number;
  currentYearCommittees: number;
  totalCommitteeMembers: number;
  archivedProjects: number;
}

export interface ProjectsApiResponse {
  data: Project[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CommitteeLeader {
  id: string;
  roleId: string;
  roleName: LeadershipRole;
  memberId?: string;
  memberName?: string;
  memberEmail?: string;
  memberPhone?: string;
  memberUnit?: string;
  tenureStart?: string;
  tenureEnd?: string;
  status: LeadershipStatus;
  isAssigned: boolean;
}

export interface CommitteeMember {
  id: string;
  memberId: string;
  name: string;
  role: string;
  position: LeadershipRole | "Member";
  email: string;
  phone: string;
  band: string;
  unit: string;
  assignedDate: string;
  startDate: string;
  endDate: string;
  status: CommitteeMemberStatus;
  avatarColor?: string;
  initials?: string;
}

export interface ProjectHistory {
  id: string;
  date: string;
  action: string;
  performedBy: string;
  description: string;
  type: HistoryActionType;
  metadata?: Record<string, any>;
}

export interface ArchivedProject extends Project {
  leadership: {
    chairperson?: { name: string; unit: string; email: string };
    secretary?: { name: string; unit: string; email: string };
    coordinator?: { name: string; unit: string; email: string };
  };
  achievements?: string;
}

export interface LeadershipAssignment {
  projectId: string;
  roleId: string;
  memberId: string;
  roleName: LeadershipRole;
  tenureStart: string;
  tenureEnd: string;
}

export interface MemberAssignment {
  projectId: string;
  memberId: string;
  role: string;
  position: string;
  startDate: string;
  endDate: string;
}