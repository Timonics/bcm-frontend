// services/leadership.service.ts
// Live API: /leadership/overview, /leadership/roles, /leadership/assignments, /leadership/export
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  LeadershipOverviewResponseDto,
  LeadershipRoleResponseDto,
  LeadershipAssignmentResponseDto,
  CreateLeadershipRoleDto,
  UpdateLeadershipRoleDto,
  AssignLeadershipDto,
  UpdateLeadershipAssignmentDto,
  LeadershipAssignmentsListParams,
} from "@/types/leadership-api.types";

export class LeadershipService {
  private static BASE_URL = "/leadership";

  // ─── Overview ──────────────────────────────────────────────────────────────
  static async getOverview(): Promise<LeadershipOverviewResponseDto> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch overview");
    }
    return response.data as LeadershipOverviewResponseDto;
  }

  // ─── Role templates ────────────────────────────────────────────────────────
  static async getRoles(category?: string): Promise<LeadershipRoleResponseDto[]> {
    const url = `${this.BASE_URL}/roles${category ? `?category=${category}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch roles");
    }
    return (response.data as LeadershipRoleResponseDto[]) ?? [];
  }

  static async getRoleById(id: string): Promise<LeadershipRoleResponseDto> {
    const response = await api.get(`${this.BASE_URL}/roles/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Role not found");
    }
    return response.data as LeadershipRoleResponseDto;
  }

  static async createRole(payload: CreateLeadershipRoleDto): Promise<LeadershipRoleResponseDto> {
    const response = await api.post(`${this.BASE_URL}/roles`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create role");
    }
    return response.data as LeadershipRoleResponseDto;
  }

  static async updateRole(
    id: string,
    payload: UpdateLeadershipRoleDto,
  ): Promise<LeadershipRoleResponseDto> {
    const response = await api.patch(`${this.BASE_URL}/roles/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update role");
    }
    return response.data as LeadershipRoleResponseDto;
  }

  static async deleteRole(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/roles/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete role");
    }
  }

  // ─── Assignments ────────────────────────────────────────────────────────────
  /**
   * GET /leadership/assignments — returns plain array of
   * LeadershipAssignmentResponseDto. The backend supports a rich set of
   * query params (search, category, scopeEntity, scopeId, leadershipStatus,
   * statusBadge, page, limit).
   */
  static async getAssignments(
    params: LeadershipAssignmentsListParams = {},
  ): Promise<LeadershipAssignmentResponseDto[]> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.category) query.append("category", params.category);
    if (params.scopeEntity) query.append("scopeEntity", params.scopeEntity);
    if (params.scopeId) query.append("scopeId", params.scopeId);
    if (params.leadershipStatus) query.append("leadershipStatus", params.leadershipStatus);
    if (params.statusBadge) query.append("statusBadge", params.statusBadge);
    if (params.page !== undefined) query.append("page", String(params.page));
    if (params.limit !== undefined) query.append("limit", String(params.limit));
    const qs = query.toString();
    const url = `${this.BASE_URL}/assignments${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch assignments");
    }
    return (response.data as LeadershipAssignmentResponseDto[]) ?? [];
  }

  static async getAssignmentById(id: string): Promise<LeadershipAssignmentResponseDto> {
    const response = await api.get(`${this.BASE_URL}/assignments/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Assignment not found");
    }
    return response.data as LeadershipAssignmentResponseDto;
  }

  static async createAssignment(
    payload: AssignLeadershipDto,
  ): Promise<LeadershipAssignmentResponseDto> {
    const response = await api.post(`${this.BASE_URL}/assignments`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create assignment");
    }
    return response.data as LeadershipAssignmentResponseDto;
  }

  static async updateAssignment(
    id: string,
    payload: UpdateLeadershipAssignmentDto,
  ): Promise<LeadershipAssignmentResponseDto> {
    const response = await api.patch(`${this.BASE_URL}/assignments/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update assignment");
    }
    return response.data as LeadershipAssignmentResponseDto;
  }

  static async deleteAssignment(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/assignments/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete assignment");
    }
  }

  // ─── Export ─────────────────────────────────────────────────────────────────
  static async exportAssignments(
    params: LeadershipAssignmentsListParams = {},
  ): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.category) query.append("category", params.category);
    if (params.scopeEntity) query.append("scopeEntity", params.scopeEntity);
    if (params.scopeId) query.append("scopeId", params.scopeId);
    if (params.leadershipStatus) query.append("leadershipStatus", params.leadershipStatus);
    if (params.statusBadge) query.append("statusBadge", params.statusBadge);
    const qs = query.toString();
    const url = `${this.BASE_URL}/export${qs ? `?${qs}` : ""}`;
    const response = await api.get(url, { responseType: "blob" });
    if (!response.success) {
      throw new Error(response.message || "Export failed");
    }
    return response.data as Blob;
  }
}
