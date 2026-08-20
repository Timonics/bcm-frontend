// services/classes.service.ts
// Live API: 3 parallel routers — /classes/pre-youth, /classes/baptismal, /classes/ets
// 38 endpoints total. Source: docs/api/openapi.json
// Each (type, operation) pair hits the same shape; we factor around the
// classType parameter.

import { api } from "@/lib/api";
import type {
  ClassType,
  ClassBatchOverviewDto,
  ClassBatchDetailDto,
  ClassBatchMemberDto,
  ClassBatchLeadershipDto,
  ClassOverviewResponseDto,
  CreateClassBatchDto,
  UpdateClassBatchDto,
  UpdateBatchStatusDto,
  AddClassMemberDto,
  UpdateEnrollmentStatusDto,
  ApproveEnrollmentDto,
  AssignClassLeadershipDto,
} from "@/types/classes-api.types";

const TYPE_PATH: Record<ClassType, string> = {
  PREYOUTH: "pre-youth",
  BAPTISMAL: "baptismal",
  ETS: "ets",
};

const toPath = (type: ClassType) => `/classes/${TYPE_PATH[type]}`;

export class ClassesService {
  // ─── Overview stats ────────────────────────────────────────────────────────
  static async getOverview(type: ClassType): Promise<ClassOverviewResponseDto> {
    const response = await api.get(`${toPath(type)}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch class overview");
    }
    return response.data as ClassOverviewResponseDto;
  }

  // ─── Batches list ──────────────────────────────────────────────────────────
  static async getBatches(type: ClassType): Promise<ClassBatchOverviewDto[]> {
    const response = await api.get(`${toPath(type)}/batches`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch batches");
    }
    return (response.data as ClassBatchOverviewDto[]) ?? [];
  }

  static async getBatchById(
    type: ClassType,
    id: string,
  ): Promise<ClassBatchDetailDto> {
    const response = await api.get(`${toPath(type)}/batches/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Batch not found");
    }
    return response.data as ClassBatchDetailDto;
  }

  static async createBatch(
    type: ClassType,
    payload: CreateClassBatchDto,
  ): Promise<ClassBatchDetailDto> {
    const response = await api.post(`${toPath(type)}/batches`, {
      ...payload,
      classTypeCode: type,
    });
    if (!response.success) {
      throw new Error(response.message || "Failed to create batch");
    }
    return response.data as ClassBatchDetailDto;
  }

  static async updateBatch(
    type: ClassType,
    id: string,
    payload: UpdateClassBatchDto,
  ): Promise<ClassBatchDetailDto> {
    const response = await api.patch(`${toPath(type)}/batches/${id}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update batch");
    }
    return response.data as ClassBatchDetailDto;
  }

  static async updateBatchStatus(
    type: ClassType,
    id: string,
    payload: UpdateBatchStatusDto,
  ): Promise<ClassBatchDetailDto> {
    const response = await api.patch(
      `${toPath(type)}/batches/${id}/status`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to update status");
    }
    return response.data as ClassBatchDetailDto;
  }

  static async deleteBatch(type: ClassType, id: string): Promise<void> {
    const response = await api.delete(`${toPath(type)}/batches/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to delete batch");
    }
  }

  // ─── Members ──────────────────────────────────────────────────────────────
  static async addMember(
    type: ClassType,
    batchId: string,
    payload: AddClassMemberDto,
  ): Promise<void> {
    const response = await api.post(
      `${toPath(type)}/batches/${batchId}/members`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to add member");
    }
  }

  static async removeMember(
    type: ClassType,
    batchId: string,
    memberId: string,
  ): Promise<void> {
    const response = await api.delete(
      `${toPath(type)}/batches/${batchId}/members/${memberId}`,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to remove member");
    }
  }

  static async updateEnrollmentStatus(
    type: ClassType,
    batchId: string,
    memberId: string,
    payload: UpdateEnrollmentStatusDto,
  ): Promise<void> {
    const response = await api.patch(
      `${toPath(type)}/batches/${batchId}/members/${memberId}`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to update enrollment");
    }
  }

  // Pre-Youth has an extra endpoint: PATCH /classes/pre-youth/enrollments/{enrollmentId}
  static async updateEnrollmentById(
    enrollmentId: string,
    payload: UpdateEnrollmentStatusDto,
  ): Promise<void> {
    const response = await api.patch(
      `/classes/pre-youth/enrollments/${enrollmentId}`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to update enrollment");
    }
  }

  // ─── Approvals ─────────────────────────────────────────────────────────────
  static async approveEnrollments(
    type: ClassType,
    batchId: string,
    payload: ApproveEnrollmentDto,
  ): Promise<void> {
    const response = await api.post(
      `${toPath(type)}/batches/${batchId}/approve`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to approve enrollments");
    }
  }

  // ─── Graduation readiness ──────────────────────────────────────────────────
  static async markReadyForGraduation(
    type: ClassType,
    batchId: string,
  ): Promise<void> {
    const response = await api.post(
      `${toPath(type)}/batches/${batchId}/mark-ready`,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to mark members ready");
    }
  }

  // ─── Leadership ────────────────────────────────────────────────────────────
  static async assignLeadership(
    type: ClassType,
    batchId: string,
    payload: AssignClassLeadershipDto,
  ): Promise<void> {
    const response = await api.post(
      `${toPath(type)}/batches/${batchId}/leadership`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to assign leadership");
    }
  }
}
