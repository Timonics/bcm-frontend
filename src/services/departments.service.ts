// services/departments.service.ts
// Live API: /departments, /departments/{id}, /departments/{id}/members,
// /departments/{id}/leadership, /departments/{id}/units, /departments/overview
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  DepartmentOverviewResponseDto,
  DepartmentDetailResponseDto,
  DepartmentMemberResponseDto,
  DepartmentLeadershipResponseDto,
  DepartmentUnitResponseDto,
  DepartmentOverviewStatsDto,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  AddDepartmentMemberDto,
} from "@/types/departments-api.types";

export interface DepartmentsListParams {
  search?: string;
}

export class DepartmentsService {
  private static BASE_URL = "/departments";

  static async getDepartments(
    params: DepartmentsListParams = {},
  ): Promise<DepartmentOverviewResponseDto[]> {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    const qs = query.toString();
    const url = `${this.BASE_URL}${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch departments");
    }
    return (response.data as DepartmentOverviewResponseDto[]) ?? [];
  }

  /**
   * GET /departments/overview — DepartmentOverviewStatsDto
   */
  static async getStats(): Promise<DepartmentOverviewStatsDto> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch stats");
    }
    return response.data as DepartmentOverviewStatsDto;
  }

  static async getDepartmentById(id: string): Promise<DepartmentDetailResponseDto> {
    const response = await api.get(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Department not found");
    }
    return response.data as DepartmentDetailResponseDto;
  }

  static async createDepartment(
    payload: CreateDepartmentDto,
  ): Promise<DepartmentDetailResponseDto> {
    const response = await api.post(this.BASE_URL, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create department");
    }
    return response.data as DepartmentDetailResponseDto;
  }

  static async updateDepartment(
    id: string,
    payload: UpdateDepartmentDto,
  ): Promise<DepartmentDetailResponseDto> {
    const response = await api.patch(`${this.BASE_URL}/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update department");
    }
    return response.data as DepartmentDetailResponseDto;
  }

  static async deleteDepartment(id: string): Promise<void> {
    const response = await api.delete(`${this.BASE_URL}/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete department");
    }
  }

  static async getDepartmentMembers(
    departmentId: string,
  ): Promise<DepartmentMemberResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${departmentId}/members`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch members");
    }
    return (response.data as DepartmentMemberResponseDto[]) ?? [];
  }

  static async addMember(
    departmentId: string,
    payload: AddDepartmentMemberDto,
  ): Promise<void> {
    const response = await api.post(
      `${this.BASE_URL}/${departmentId}/members`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to add member");
    }
  }

  static async getDepartmentLeadership(
    departmentId: string,
  ): Promise<DepartmentLeadershipResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${departmentId}/leadership`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch leadership");
    }
    return (response.data as DepartmentLeadershipResponseDto[]) ?? [];
  }

  static async getDepartmentUnits(
    departmentId: string,
  ): Promise<DepartmentUnitResponseDto[]> {
    const response = await api.get(`${this.BASE_URL}/${departmentId}/units`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch units");
    }
    return (response.data as DepartmentUnitResponseDto[]) ?? [];
  }

  static async addUnitToDepartment(
    departmentId: string,
    unitId: string,
  ): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/${departmentId}/units`, {
      unitId,
    });
    if (!response.success) {
      throw new Error(response.message || "Failed to add unit to department");
    }
  }
}
