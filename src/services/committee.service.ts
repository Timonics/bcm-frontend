import { api } from "@/lib/api";
import type {
  ApiProject,
  ProjectsApiResponse,
  ProjectsQueryParams,
  CommitteeStatsResponse,
  CreateProjectPayload,
  UpdateProjectPayload,
} from "@/types/committees-api.types";
import { CommitteeMember } from "@/types/committees.types";
import { LeadershipService } from "./leadership.service";
import { LeadershipAssignment } from "@/types/leadership.types";

export class CommitteesService {
  private static BASE_URL = "/committees";

  static async getProjects(
    params: ProjectsQueryParams,
  ): Promise<ProjectsApiResponse> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.year) query.append("year", String(params.year));
    if (params.projectType) query.append("projectType", params.projectType);
    if (params.status) query.append("status", params.status);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const response = await api.get(`${this.BASE_URL}?${query.toString()}`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch projects");
    return response.data as ProjectsApiResponse;
  }

  static async getStats(): Promise<CommitteeStatsResponse> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch stats");
    return response.data as CommitteeStatsResponse;
  }

  static async getProjectById(id: string): Promise<ApiProject> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success)
      throw new Error(response.message || "Project not found");
    return response.data as ApiProject;
  }

  static async createProject(
    payload: CreateProjectPayload,
  ): Promise<ApiProject> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success)
      throw new Error(response.message || "Failed to create project");
    return response.data as ApiProject;
  }

  static async updateProject(
    id: string,
    payload: UpdateProjectPayload,
  ): Promise<ApiProject> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success)
      throw new Error(response.message || "Failed to update project");
    return response.data as ApiProject;
  }

  static async deleteProject(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success)
      throw new Error(response.message || "Failed to delete project");
  }

  static async completeProject(id: string): Promise<void> {
    const response = await api.patch(`${this.BASE_URL}/${id}/complete`);
    if (!response.success)
      throw new Error(response.message || "Failed to complete project");
  }

  static async getProjectMembers(
    projectId: string,
  ): Promise<CommitteeMember[]> {
    const response = await api.get(`${this.BASE_URL}/${projectId}/members`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch members");
    return response.data as CommitteeMember[];
  }

  static async assignMember(
    projectId: string,
    memberId: string,
    startDate: string,
  ): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${projectId}/members`, {
      memberId,
      startDate,
    });
    if (!response.success)
      throw new Error(response.message || "Failed to assign member");
  }

  static async removeMember(
    projectId: string,
    memberId: string,
  ): Promise<void> {
    const response = await api.delete(
      `${this.BASE_URL}/${projectId}/members/${memberId}`,
    );
    if (!response.success)
      throw new Error(response.message || "Failed to remove member");
  }

  static async getCommitteeLeadership(
    projectId: string,
  ): Promise<LeadershipAssignment[]> {
    const response = await LeadershipService.getAssignments({
      scopeEntity: "PROJECT",
      scopeId: projectId,
    });
    return response.data;
  }
}
