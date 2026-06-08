// services/member.service.ts
import { api } from "@/lib/api";
import type {
  ApiMember,
  MembersApiResponse,
  MembersQueryParams,
  MemberStatsResponse,
  CreateMemberPayload,
  UpdateMemberPayload,
} from "@/types/member-api.types";

export class MemberService {
  private static BASE_URL = "/members";

  /**
   * Get paginated, filtered members list
   */
  static async getMembers(params: MembersQueryParams): Promise<MembersApiResponse> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.gender) query.append("gender", params.gender);
    if (params.bandId) query.append("bandId", params.bandId);
    if (params.unitId) query.append("unitId", params.unitId);
    if (params.classBatchId) query.append("classBatchId", params.classBatchId);
    if (params.status) query.append("status", params.status);
    if (params.limit) query.append("limit", String(params.limit));
    if (params.page) query.append("page", String(params.page));

    const url = `${this.BASE_URL}?${query.toString()}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return response.data as MembersApiResponse;
  }

  /**
   * Get member overview statistics (total, active, overgrown, suspended)
   */
  static async getStats(): Promise<MemberStatsResponse> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch member stats");
    }
    return response.data as MemberStatsResponse;
  }

  /**
   * Get single member by ID
   */
  static async getMemberById(id: string): Promise<ApiMember> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Member not found");
    }
    return response.data as ApiMember;
  }

  /**
   * Create a new member
   */
  static async createMember(payload: CreateMemberPayload): Promise<ApiMember> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create member");
    }
    return response.data as ApiMember;
  }

  /**
   * Update an existing member
   */
  static async updateMember(id: string, payload: UpdateMemberPayload): Promise<ApiMember> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update member");
    }
    return response.data as ApiMember;
  }

  /**
   * Delete a member (Super Admin only)
   */
  static async deleteMember(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete member");
    }
  }

  /**
   * Import members from CSV (base64 file)
   */
  static async importMembers(fileBase64: string, filename: string): Promise<{ success: number; failed: number; errors: string[] }> {
    const response = await api.post(`${this.BASE_URL}/import`, { fileBase64, filename });
    if (!response.success) {
      throw new Error(response.message || "Failed to import members");
    }
    return response.data;
  }

  /**
   * Export members to CSV (download)
   */
  static async exportMembers(params: MembersQueryParams): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.gender) query.append("gender", params.gender);
    if (params.bandId) query.append("bandId", params.bandId);
    if (params.unitId) query.append("unitId", params.unitId);
    if (params.classBatchId) query.append("classBatchId", params.classBatchId);
    if (params.status) query.append("status", params.status);

    const url = `${this.BASE_URL}/export/csv?${query.toString()}`;
    // For download, we need a different axios config to get blob
    const response = await api.get(url, { responseType: "blob" } as any);
    if (!response.success) {
      throw new Error("Failed to export members");
    }
    return response.data as Blob;
  }
}