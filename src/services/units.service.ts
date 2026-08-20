// services/units.service.ts
// Live API: /units, /units/{id}, /units/{id}/members, /units/{id}/leadership,
// /units/{id}/leadership (assign), /units/overview
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  UnitOverviewResponseDto,
  UnitDetailResponseDto,
  UnitMemberResponseDto,
  UnitLeadershipResponseDto,
  UnitOverviewStatsDto,
  CreateUnitDto,
  UpdateUnitDto,
  AddUnitMemberDto,
  AssignUnitLeadershipDto,
} from "@/types/units-api.types";

export interface UnitsListParams {
  search?: string;
}

export class UnitsService {
  private static BASE_URL = "/units";

  static async getUnits(params: UnitsListParams = {}): Promise<UnitOverviewResponseDto[]> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    const qs = query.toString();
    const url = `${this.BASE_URL}${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch units");
    }
    return (response.data as UnitOverviewResponseDto[]) ?? [];
  }

  /**
   * GET /units/overview — UnitOverviewStatsDto
   */
  static async getStats(): Promise<UnitOverviewStatsDto> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch stats");
    }
    return response.data as UnitOverviewStatsDto;
  }

  static async getUnitById(id: string): Promise<UnitDetailResponseDto> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Unit not found");
    }
    return response.data as UnitDetailResponseDto;
  }

  static async createUnit(payload: CreateUnitDto): Promise<UnitDetailResponseDto> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create unit");
    }
    return response.data as UnitDetailResponseDto;
  }

  static async updateUnit(id: string, payload: UpdateUnitDto): Promise<UnitDetailResponseDto> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update unit");
    }
    return response.data as UnitDetailResponseDto;
  }

  static async deleteUnit(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete unit");
    }
  }

  static async getUnitMembers(unitId: string): Promise<UnitMemberResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${unitId}/members`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return (response.data as UnitMemberResponseDto[]) ?? [];
  }

  static async addMember(unitId: string, payload: AddUnitMemberDto): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${unitId}/members`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to add member");
    }
  }

  static async removeMember(unitId: string, memberId: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${unitId}/members/${memberId}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to remove member");
    }
  }

  static async getUnitLeadership(unitId: string): Promise<UnitLeadershipResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${unitId}/leadership`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch leadership");
    }
    return (response.data as UnitLeadershipResponseDto[]) ?? [];
  }

  static async assignLeadership(
    unitId: string,
    payload: AssignUnitLeadershipDto,
  ): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${unitId}/leadership`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to assign leadership");
    }
  }
}
