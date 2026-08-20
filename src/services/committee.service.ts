// services/committee.service.ts
// Live API: /committees, /committees/{id}, /committees/{id}/members, /committees/overview,
// /committees/reports/composition, /committees/reports/leadership-participation,
// /committees/export/csv, /committees/export/pdf
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  ApiProject,
  CreateProjectDto,
  UpdateProjectDto,
  ProjectsQueryParams,
  CommitteeStatsResponse,
  CommitteeCompositionRowDto,
  AddCommitteeMemberDto,
} from "@/types/committees-api.types";
import type { CommitteeMember } from "@/types/committees.types";
import { LeadershipService } from "./leadership.service";
import type { LeadershipAssignment } from "@/types/leadership.types";

export class CommitteesService {
  private static BASE_URL = "/committees";

  /**
   * GET /committees — returns plain array of ProjectOverviewResponseDto.
   * The backend filters via query params (search, year, projectType, status, page, limit)
   * but does not return pagination metadata.
   */
  static async getProjects(
    params: ProjectsQueryParams = {},
  ): Promise<ApiProject[]> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.year !== undefined) query.append("year", String(params.year));
    if (params.projectType) query.append("projectType", params.projectType);
    if (params.status) query.append("status", params.status);
    if (params.page !== undefined) query.append("page", String(params.page));
    if (params.limit !== undefined) query.append("limit", String(params.limit));
    const qs = query.toString();
    const url = `${this.BASE_URL}${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch projects");
    }
    return (response.data as ApiProject[]) ?? [];
  }

  /**
   * GET /committees/overview — CommitteeOverviewStatsDto
   */
  static async getStats(): Promise<CommitteeStatsResponse> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch stats");
    }
    return response.data as CommitteeStatsResponse;
  }

  /**
   * GET /committees/{id} — ProjectDetailResponseDto
   */
  static async getProjectById(id: string): Promise<ApiProject> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Project not found");
    }
    return response.data as ApiProject;
  }

  /**
   * POST /committees — CreateProjectDto
   * Required: name, projectType, year, startDate
   */
  static async createProject(payload: CreateProjectDto): Promise<ApiProject> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create project");
    }
    return response.data as ApiProject;
  }

  /**
   * PATCH /committees/{id} — UpdateProjectDto
   */
  static async updateProject(
    id: string,
    payload: UpdateProjectDto,
  ): Promise<ApiProject> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update project");
    }
    return response.data as ApiProject;
  }

  /**
   * DELETE /committees/{id}  (super admin only)
   */
  static async deleteProject(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete project");
    }
  }

  /**
   * PATCH /committees/{id}/complete — mark as completed
   */
  static async completeProject(id: string): Promise<void> {
    const response = await api.patch(`${this.BASE_URL}/${id}/complete`);
    if (!response.success) {
      throw new Error(response.message || "Failed to complete project");
    }
  }

  /**
   * GET /committees/{id}/members
   */
  static async getProjectMembers(projectId: string): Promise<CommitteeMember[]> {
    const response = await api.get(`${this.BASE_URL}/${projectId}/members`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return (response.data as CommitteeMember[]) ?? [];
  }

  /**
   * POST /committees/{id}/members — AddCommitteeMemberDto
   */
  static async assignMember(
    projectId: string,
    payload: AddCommitteeMemberDto,
  ): Promise<void> {
    const response = await api.post(
      `${this.BASE_URL}/${projectId}/members`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to assign member");
    }
  }

  /**
   * DELETE /committees/{id}/members/{memberId}
   */
  static async removeMember(projectId: string, memberId: string): Promise<void> {
    const response = await api.delete(
      `${this.BASE_URL}/${projectId}/members/${memberId}`,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to remove member");
    }
  }

  /**
   * GET /committees/reports/composition — CommitteeCompositionRowDto[]
   */
  static async getCompositionReport(): Promise<CommitteeCompositionRowDto[]> {
    const response = await api.get(`${this.BASE_URL}/reports/composition`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch composition report");
    }
    return (response.data as CommitteeCompositionRowDto[]) ?? [];
  }

  /**
   * GET /committees/reports/leadership-participation
   */
  static async getLeadershipParticipationReport(): Promise<any> {
    const response = await api.get(
      `${this.BASE_URL}/reports/leadership-participation`,
    );
    if (!response.success) {
      throw new Error(
        response.message || "Failed to fetch leadership participation report",
      );
    }
    return response.data;
  }

  /**
   * GET /committees/export/csv — returns Blob for download
   */
  static async exportCsv(params: ProjectsQueryParams = {}): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.year !== undefined) query.append("year", String(params.year));
    if (params.projectType) query.append("projectType", params.projectType);
    if (params.status) query.append("status", params.status);
    const qs = query.toString();
    const url = `${this.BASE_URL}/export/csv${qs ? `?${qs}` : ""}`;
    const response = await api.get(url, { responseType: "blob" });
    if (!response.success) {
      throw new Error(response.message || "Failed to export CSV");
    }
    return response.data as Blob;
  }

  /**
   * GET /committees/export/pdf — returns Blob for download
   */
  static async exportPdf(params: ProjectsQueryParams = {}): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.year !== undefined) query.append("year", String(params.year));
    if (params.projectType) query.append("projectType", params.projectType);
    if (params.status) query.append("status", params.status);
    const qs = query.toString();
    const url = `${this.BASE_URL}/export/pdf${qs ? `?${qs}` : ""}`;
    const response = await api.get(url, { responseType: "blob" });
    if (!response.success) {
      throw new Error(response.message || "Failed to export PDF");
    }
    return response.data as Blob;
  }

  /**
   * Leadership assignments scoped to a project — uses the leadership module
   * (no project-scoped endpoint on the live backend for this).
   */
  static async getCommitteeLeadership(
    projectId: string,
  ): Promise<LeadershipAssignment[]> {
    return LeadershipService.getAssignments({
      scopeEntity: "PROJECT",
      scopeId: projectId,
    }) as unknown as LeadershipAssignment[];
  }
}
