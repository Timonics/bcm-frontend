/**
 * committee.service.ts
 *
 * API service layer for the Committee Management module.
 * All methods return raw data — React Query handles
 * caching, loading states, and error states.
 *
 * TODO: Replace mock implementations with real API calls when backend is ready.
 * Base URL is read from NEXT_PUBLIC_API_URL in .env.local
 */

import { api } from "@/lib/api";
import type {
  Project,
  ProjectFilters,
  ProjectsStats,
  ProjectHistory,
  ArchivedProject,
  CommitteeLeader,
  CommitteeMember,
  LeadershipAssignment,
  MemberAssignment,
  LeadershipRole,
} from "@/types/committees.types";

// Import mock data generators
import {
  MOCK_PROJECTS,
  getMockProjectHistory,
  getMockArchivedProjects,
  getMockCommitteeLeadership,
  getMockCommitteeMembers,
} from "@/data/committees.mock";

/**
 * applyFilters
 * Client-side filter logic used by mock service.
 * Real API will handle filtering server-side.
 * Remove this when connecting real backend.
 */
function applyFilters(projects: Project[], filters: ProjectFilters): Project[] {
  return projects.filter((project) => {
    /** Search — matches project name or description */
    if (filters.search) {
      const query = filters.search.toLowerCase();
      const matchesName = project.projectName.toLowerCase().includes(query);
      const matchesDesc = project.description?.toLowerCase().includes(query);
      if (!matchesName && !matchesDesc) return false;
    }

    /** Year */
    if (filters.year && filters.year !== "all") {
      if (project.year.toString() !== filters.year) return false;
    }

    /** Status */
    if (filters.status && filters.status !== "all") {
      if (project.status !== filters.status) return false;
    }

    /** Project Type */
    if (filters.projectType && filters.projectType !== "all") {
      if (project.projectType !== filters.projectType) return false;
    }

    return true;
  });
}

export class CommitteeService {
  /**
   * getProjects
   * Returns filtered list of projects.
   *
   * MOCK: Filters MOCK_PROJECTS in memory.
   * Simulates network delay so skeleton loader shows.
   *
   * TODO: Replace with real API call:
   * const response = await api.get<ProjectsApiResponse>(
   *   "/committees/projects",
   *   { params: { ...filters } }
   * );
   * return response.data;
   */
  static async getProjects(filters: ProjectFilters): Promise<Project[]> {
    /** Simulate network latency */
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const filtered = applyFilters(MOCK_PROJECTS, filters);
    return filtered;
  }

  /**
   * getProjectStats
   * Returns summary statistics for projects.
   *
   * TODO: Replace with:
   * const response = await api.get("/committees/stats");
   * return response.data;
   */
  static async getProjectStats(projects: Project[]): Promise<ProjectsStats> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const activeProjects = projects.filter((p) => p.status === "Active").length;
    const currentYearCommittees = projects.filter((p) => p.year === 2025).length;
    const totalCommitteeMembers = projects
      .filter((p) => p.status === "Active")
      .reduce((sum, p) => sum + p.committeeSize, 0);
    const archivedProjects = projects.filter((p) => p.status === "Completed").length;

    return {
      activeProjects,
      currentYearCommittees,
      totalCommitteeMembers,
      archivedProjects,
    };
  }

  /**
   * getProjectById
   * Returns a single project by ID.
   *
   * TODO: Replace with:
   * const response = await api.get(`/committees/projects/${id}`);
   * return response.data;
   */
  static async getProjectById(id: string): Promise<Project | null> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const project = MOCK_PROJECTS.find((p) => p.id === id);
    return project || null;
  }

  /**
   * getProjectHistory
   * Returns history/activity log for a project.
   *
   * TODO: Replace with:
   * const response = await api.get(`/committees/projects/${id}/history`);
   * return response.data;
   */
  static async getProjectHistory(projectId: string): Promise<ProjectHistory[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return getMockProjectHistory(projectId);
  }

  /**
   * getArchivedProjects
   * Returns list of archived/completed projects.
   *
   * TODO: Replace with:
   * const response = await api.get("/committees/archived");
   * return response.data;
   */
  static async getArchivedProjects(): Promise<ArchivedProject[]> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return getMockArchivedProjects();
  }

  /**
   * getCommitteeLeadership
   * Returns leadership roles for a project.
   *
   * TODO: Replace with:
   * const response = await api.get(`/committees/projects/${projectId}/leadership`);
   * return response.data;
   */
  static async getCommitteeLeadership(projectId: string): Promise<CommitteeLeader[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return getMockCommitteeLeadership(projectId);
  }

  /**
   * getCommitteeMembers
   * Returns committee members for a project.
   *
   * TODO: Replace with:
   * const response = await api.get(`/committees/projects/${projectId}/members`);
   * return response.data;
   */
  static async getCommitteeMembers(projectId: string): Promise<CommitteeMember[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return getMockCommitteeMembers(projectId);
  }

  /**
   * createProject
   * Creates a new project/committee.
   *
   * TODO: Replace with:
   * const response = await api.post("/committees/projects", data);
   * return response.data;
   */
  static async createProject(data: Partial<Project>): Promise<Project> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newProject: Project = {
      id: `p${Date.now()}`,
      projectName: data.projectName || "",
      projectType: data.projectType || "General",
      year: data.year || new Date().getFullYear(),
      committeeSize: 0,
      status: data.status || "Planned",
      startDate: data.startDate || new Date().toISOString().split("T")[0],
      endDate: data.endDate,
      description: data.description,
      progress: data.status === "Active" ? 0 : undefined,
    };

    return newProject;
  }

  /**
   * updateProject
   * Updates an existing project.
   *
   * TODO: Replace with:
   * const response = await api.put(`/committees/projects/${id}`, data);
   * return response.data;
   */
  static async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const existing = MOCK_PROJECTS.find((p) => p.id === id);
    if (!existing) throw new Error("Project not found");

    return {
      ...existing,
      ...data,
    };
  }

  /**
   * deleteProject
   * Deletes/archives a project.
   *
   * TODO: Replace with:
   * await api.delete(`/committees/projects/${id}`);
   */
  static async deleteProject(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 800));
  }

  /**
   * assignLeadership
   * Assigns a member to a leadership role.
   *
   * TODO: Replace with:
   * const response = await api.post(`/committees/projects/${projectId}/leadership`, assignment);
   * return response.data;
   */
  static async assignLeadership(
    projectId: string,
    assignment: LeadershipAssignment
  ): Promise<CommitteeLeader> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Mock member data
    const mockMemberName = assignment.roleName === "Chairperson" 
      ? "Pastor David Mensah" 
      : assignment.roleName === "Secretary"
      ? "Brother Emmanuel Asante"
      : "Sister Grace Owusu";

    return {
      id: `cl${Date.now()}`,
      roleId: assignment.roleId,
      roleName: assignment.roleName,
      memberId: assignment.memberId,
      memberName: mockMemberName,
      memberEmail: `${mockMemberName.toLowerCase().replace(/\s/g, ".")}@church.org`,
      memberPhone: "+233 20 XXX XXXX",
      memberUnit: "Accra Central",
      tenureStart: assignment.tenureStart,
      tenureEnd: assignment.tenureEnd,
      status: "Active",
      isAssigned: true,
    };
  }

  /**
   * assignMember
   * Assigns a member to the committee.
   *
   * TODO: Replace with:
   * const response = await api.post(`/committees/projects/${projectId}/members`, assignment);
   * return response.data;
   */
  static async assignMember(
    projectId: string,
    assignment: MemberAssignment
  ): Promise<CommitteeMember> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Mock member data
    const mockName = assignment.position === "Chairperson"
      ? "Pastor David Mensah"
      : assignment.position === "Secretary"
      ? "Brother Emmanuel Asante"
      : assignment.position === "Coordinator"
      ? "Sister Grace Owusu"
      : "Brother Kwame Boateng";

    const initials = mockName.split(" ").map(n => n[0]).join("").substring(0, 2);
    const avatarColors = ["#DBEAFE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#EDE9FE", "#FFEDD5"];
    const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

    return {
      id: `cm${Date.now()}`,
      memberId: assignment.memberId,
      name: mockName,
      role: assignment.role,
      position: assignment.position as any,
      email: `${mockName.toLowerCase().replace(/\s/g, ".")}@church.org`,
      phone: "+233 20 XXX XXXX",
      band: ["Band A", "Band B", "Band C", "Band D", "Band E", "Band F"][Math.floor(Math.random() * 6)],
      unit: ["Accra Central", "Kumasi", "Tema", "Takoradi", "Cape Coast"][Math.floor(Math.random() * 5)],
      assignedDate: new Date().toISOString().split("T")[0],
      startDate: assignment.startDate,
      endDate: assignment.endDate,
      status: "Active",
      avatarColor,
      initials,
    };
  }

  /**
   * removeMember
   * Removes a member from the committee.
   *
   * TODO: Replace with:
   * await api.delete(`/committees/projects/${projectId}/members/${memberId}`);
   */
  static async removeMember(projectId: string, memberId: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  /**
   * exportCommitteeList
   * Exports committee members list as CSV.
   *
   * TODO: Replace with actual API export endpoint
   */
  static async exportCommitteeList(projectId: string, projectName: string): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const csvContent = "Name,Role,Email,Phone,Unit,Start Date,End Date,Status\nJohn Doe,Member,john@church.org,+233 XX XXX XXXX,Main,2025-01-01,2025-12-31,Active";
    return new Blob([csvContent], { type: "text/csv" });
  }

  /**
   * exportFullArchive
   * Exports full committee archive report.
   *
   * TODO: Replace with actual API export endpoint
   */
  static async exportFullArchive(): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const csvContent = "Project Name,Year,Type,Status,Committee Size\nEaster Revival,2025,Evangelism,Active,12";
    return new Blob([csvContent], { type: "text/csv" });
  }
}