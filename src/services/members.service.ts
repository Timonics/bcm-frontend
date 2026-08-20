// services/members.service.ts
// Live API: GET /members (array), GET /members/{id}, POST /members, PATCH /members/{id},
// DELETE /members/{id}, GET /members/overview, POST /members/import, GET /members/export/csv
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  ApiMember,
  MembersListResponse,
  MembersQueryParams,
  MemberStatsResponse,
  CreateMemberPayload,
  UpdateMemberPayload,
} from "@/types/member-api.types";

export class MemberService {
  private static BASE_URL = "/members";

  /**
   * GET /members
   * Returns a plain array of members. The backend filters via query params
   * but does not return pagination metadata — call `limit` + `page` and
   * slice client-side, or use the response length to drive pagination.
   */
  static async getMembers(params: MembersQueryParams = {}): Promise<MembersListResponse> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.gender) query.append("gender", params.gender);
    if (params.bandId) query.append("bandId", params.bandId);
    if (params.unitId) query.append("unitId", params.unitId);
    if (params.classBatchId) query.append("classBatchId", params.classBatchId);
    if (params.status) query.append("status", params.status);
    if (params.limit !== undefined) query.append("limit", String(params.limit));
    if (params.page !== undefined) query.append("page", String(params.page));

    const qs = query.toString();
    const url = `${this.BASE_URL}${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return (response.data as MembersListResponse) ?? [];
  }

  /**
   * GET /members/overview
   */
  static async getStats(): Promise<MemberStatsResponse> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch member stats");
    }
    return response.data as MemberStatsResponse;
  }

  /**
   * GET /members/{id}
   */
  static async getMemberById(id: string): Promise<ApiMember> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Member not found");
    }
    return response.data as ApiMember;
  }

  /**
   * POST /members
   */
  static async createMember(payload: CreateMemberPayload): Promise<ApiMember> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create member");
    }
    return response.data as ApiMember;
  }

  /**
   * PATCH /members/{id}
   */
  static async updateMember(id: string, payload: UpdateMemberPayload): Promise<ApiMember> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update member");
    }
    return response.data as ApiMember;
  }

  /**
   * DELETE /members/{id}  (Super Admin only)
   */
  static async deleteMember(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete member");
    }
  }

  /**
   * POST /members/import   — body { fileBase64, filename }
   */
  static async importMembers(
    fileBase64: string,
    filename: string,
  ): Promise<{ success: number; failed: number; errors: string[] }> {
    const response = await api.post(`${this.BASE_URL}/import`, {
      fileBase64,
      filename,
    });
    if (!response.success) {
      throw new Error(response.message || "Failed to import members");
    }
    return response.data ?? { success: 0, failed: 0, errors: [] };
  }

  /**
   * GET /members/export/csv — returns a Blob for download.
   */
  static async exportMembers(params: MembersQueryParams = {}): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.gender) query.append("gender", params.gender);
    if (params.bandId) query.append("bandId", params.bandId);
    if (params.unitId) query.append("unitId", params.unitId);
    if (params.classBatchId) query.append("classBatchId", params.classBatchId);
    if (params.status) query.append("status", params.status);

    const qs = query.toString();
    const url = `${this.BASE_URL}/export/csv${qs ? `?${qs}` : ""}`;
    const response = await api.get(url, { responseType: "blob" });
    if (!response.success) {
      throw new Error(response.message || "Failed to export members");
    }
    return response.data as Blob;
  }
}
