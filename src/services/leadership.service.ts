// services/leadership.service.ts
import { api } from "@/lib/api";
import type {
  LeadershipRole,
  LeadershipAssignment,
  OverviewStats,
  CreateAssignmentPayload,
  UpdateAssignmentPayload,
} from "@/types/leadership.types";

export class LeadershipService {
  private static BASE_URL = "/leadership";

  // ---------- Overview ----------
  static async getOverview(): Promise<OverviewStats> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch overview");
    return response.data;
  }

  // ---------- Role Templates ----------
  static async getRoles(category?: string): Promise<LeadershipRole[]> {
    const query = category ? `?category=${category}` : "";
    const response = await api.get(`${this.BASE_URL}/roles${query}`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch roles");
    return response.data;
  }

  static async getRoleById(id: string): Promise<LeadershipRole> {
    const response = await api.get(`${this.BASE_URL}/roles/${id}`);
    if (!response.success)
      throw new Error(response.message || "Role not found");
    return response.data;
  }

  static async createRole(payload: {
    name: string;
    category: string;
    scopeType: "global" | "contextual";
    singleHolder: boolean;
    requiresTenure: boolean;
    defaultTenureMonths: number;
    allowMultiRolePerMember: boolean;
  }): Promise<LeadershipRole> {
    const response = await api.post(`${this.BASE_URL}/roles`, payload);
    if (!response.success)
      throw new Error(response.message || "Failed to create role");
    return response.data;
  }

  static async updateRole(
    id: string,
    payload: Partial<LeadershipRole>,
  ): Promise<LeadershipRole> {
    const response = await api.patch(`${this.BASE_URL}/roles/${id}`, payload);
    if (!response.success)
      throw new Error(response.message || "Failed to update role");
    return response.data;
  }

  static async deleteRole(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/roles/${id}`);
    if (!response.success)
      throw new Error(response.message || "Failed to delete role");
  }

  // ---------- Assignments ----------
  static async getAssignments(params: {
    search?: string;
    category?: string;
    scopeEntity?: string;
    scopeId?: string;
    leadershipStatus?: string;
    statusBadge?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: LeadershipAssignment[];
    total: number;
    page: number;
    limit: number;
  }> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.category) query.append("category", params.category);
    if (params.scopeEntity) query.append("scopeEntity", params.scopeEntity);
    if (params.scopeId) query.append("scopeId", params.scopeId);
    if (params.leadershipStatus)
      query.append("leadershipStatus", params.leadershipStatus);
    if (params.statusBadge) query.append("statusBadge", params.statusBadge);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    const response = await api.get(`${this.BASE_URL}/assignments?${query}`);
    if (!response.success)
      throw new Error(response.message || "Failed to fetch assignments");
    return response.data;
  }

  static async getAssignmentById(id: string): Promise<LeadershipAssignment> {
    const response = await api.get(`${this.BASE_URL}/assignments/${id}`);
    if (!response.success)
      throw new Error(response.message || "Assignment not found");
    return response.data;
  }

  static async createAssignment(
    payload: CreateAssignmentPayload,
  ): Promise<LeadershipAssignment> {
    const response = await api.post(`${this.BASE_URL}/assignments`, payload);
    if (!response.success)
      throw new Error(response.message || "Failed to create assignment");
    return response.data;
  }

  static async updateAssignment(
    id: string,
    payload: UpdateAssignmentPayload,
  ): Promise<LeadershipAssignment> {
    const response = await api.patch(
      `${this.BASE_URL}/assignments/${id}`,
      payload,
    );
    if (!response.success)
      throw new Error(response.message || "Failed to update assignment");
    return response.data;
  }

  static async deleteAssignment(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/assignments/${id}`);
    if (!response.success)
      throw new Error(response.message || "Failed to delete assignment");
  }

  // ---------- Export ----------
  static async exportAssignments(params: {
    search?: string;
    category?: string;
    scopeEntity?: string;
    scopeId?: string;
    leadershipStatus?: string;
    statusBadge?: string;
  }): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.category) query.append("category", params.category);
    if (params.scopeEntity) query.append("scopeEntity", params.scopeEntity);
    if (params.scopeId) query.append("scopeId", params.scopeId);
    if (params.leadershipStatus)
      query.append("leadershipStatus", params.leadershipStatus);
    if (params.statusBadge) query.append("statusBadge", params.statusBadge);
    const response = await api.get(`${this.BASE_URL}/export?${query}`, {
      responseType: "blob",
    } as any);
    if (!response.success) throw new Error(response.message || "Export failed");
    return response.data as Blob;
  }
}
