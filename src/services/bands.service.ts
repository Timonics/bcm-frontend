// services/bands.service.ts
// Live API: /bands, /bands/{id}, /bands/{id}/members, /bands/{id}/executives, /bands/{id}/leadership
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  BandOverviewResponseDto,
  BandDetailResponseDto,
  BandMemberResponseDto,
  BandLeadershipResponseDto,
  CreateBandDto,
  UpdateBandDto,
  AddBandMemberDto,
  AssignBandExecutiveDto,
} from "@/types/bands-api.types";

export interface BandsListParams {
  search?: string;
}

export class BandsService {
  private static BASE_URL = "/bands";

  /**
   * GET /bands — returns plain array of BandOverviewResponseDto.
   * Only `search` is documented as a query param.
   */
  static async getBands(params: BandsListParams = {}): Promise<BandOverviewResponseDto[]> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    const qs = query.toString();
    const url = `${this.BASE_URL}${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch bands");
    }
    return (response.data as BandOverviewResponseDto[]) ?? [];
  }

  /**
   * GET /bands/overview — BandOverviewResponseDto[]
   * The live backend's `/bands` already returns overview-style data, so this
   * is the same endpoint. Kept for clarity / future divergence.
   */
  static async getOverview(): Promise<BandOverviewResponseDto[]> {
    return this.getBands();
  }

  /**
   * GET /bands/{id} — BandDetailResponseDto
   */
  static async getBandById(id: string): Promise<BandDetailResponseDto> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Band not found");
    }
    return response.data as BandDetailResponseDto;
  }

  /**
   * POST /bands — CreateBandDto
   * Required: name, bandType
   */
  static async createBand(payload: CreateBandDto): Promise<BandDetailResponseDto> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create band");
    }
    return response.data as BandDetailResponseDto;
  }

  /**
   * PATCH /bands/{id} — UpdateBandDto
   */
  static async updateBand(id: string, payload: UpdateBandDto): Promise<BandDetailResponseDto> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update band");
    }
    return response.data as BandDetailResponseDto;
  }

  /**
   * DELETE /bands/{id}  (superadmin only)
   */
  static async deleteBand(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete band");
    }
  }

  /**
   * GET /bands/{id}/members — BandMemberResponseDto[]
   */
  static async getBandMembers(bandId: string): Promise<BandMemberResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${bandId}/members`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return (response.data as BandMemberResponseDto[]) ?? [];
  }

  /**
   * POST /bands/{id}/members — AddBandMemberDto
   */
  static async addMember(bandId: string, payload: AddBandMemberDto): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${bandId}/members`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to add member");
    }
  }

  /**
   * DELETE /bands/{id}/members/{memberId}
   */
  static async removeMember(bandId: string, memberId: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${bandId}/members/${memberId}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to remove member");
    }
  }

  /**
   * GET /bands/{id}/leadership — BandLeadershipResponseDto[]
   */
  static async getBandLeadership(bandId: string): Promise<BandLeadershipResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${bandId}/leadership`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch leadership");
    }
    return (response.data as BandLeadershipResponseDto[]) ?? [];
  }

  /**
   * POST /bands/{id}/executives — AssignBandExecutiveDto
   * Required: memberId, role
   */
  static async assignExecutive(
    bandId: string,
    payload: AssignBandExecutiveDto,
  ): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${bandId}/executives`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to assign executive");
    }
  }
}
