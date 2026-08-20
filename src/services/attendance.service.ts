// services/attendance.service.ts
// Live API: /attendance/sessions, /attendance/sessions/{id}, /attendance/sessions/{id}/mark,
// /attendance/sessions/{id}/quick-count, /attendance/sessions/{id}/close, /attendance/reports
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  ApiAttendanceSession,
  CreateAttendanceData,
  MarkAttendancePayload,
  QuickCountPayload,
} from "@/types/attendance.types";

export class AttendanceService {
  private static BASE_URL = "/attendance";

  // ─── Sessions ──────────────────────────────────────────────────────────────

  /**
   * GET /attendance/sessions
   * Query: startDate, endDate, type, status
   */
  static async getSessions(params: {
    startDate?: string;
    endDate?: string;
    type?: string;
    status?: string;
  }): Promise<ApiAttendanceSession[]> {
    const query = new URLSearchParams();
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.type) query.append("type", params.type);
    if (params.status) query.append("status", params.status);
    const qs = query.toString();
    const url = `${this.BASE_URL}/sessions${qs ? `?${qs}` : ""}`;
    const response = await api.get(url);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch sessions");
    }
    return (response.data as ApiAttendanceSession[]) ?? [];
  }

  /**
   * GET /attendance/sessions/{id}
   */
  static async getSessionById(id: string): Promise<ApiAttendanceSession> {
    const response = await api.get(`${this.BASE_URL}/sessions/${id}`);
    if (!response.success) {
      throw new Error(response.message || "Session not found");
    }
    return response.data as ApiAttendanceSession;
  }

  /**
   * POST /attendance/sessions
   * CreateAttendanceSessionDto requires: title, sessionType, sessionDate,
   * attendanceMode, markingMode.
   */
  static async createSession(payload: CreateAttendanceData): Promise<ApiAttendanceSession> {
    const apiPayload = {
      title: payload.title,
      sessionType: payload.type,
      sessionDate: payload.date,
      attendanceMode: payload.mode,
      // Frontend has no UI for marking mode yet — default to Manual.
      // When a UI is added, pass through from the payload.
      markingMode: payload.markingMode ?? "Manual",
      description: payload.description,
      entityId: payload.entityId,
    };
    const response = await api.post(`${this.BASE_URL}/sessions`, apiPayload);
    if (!response.success) {
      throw new Error(response.message || "Failed to create session");
    }
    return response.data as ApiAttendanceSession;
  }

  /**
   * POST /attendance/sessions/{id}/mark
   * Submit per-member attendance for a session.
   */
  static async markAttendance(
    sessionId: string,
    payload: MarkAttendancePayload,
  ): Promise<void> {
    const response = await api.post(
      `${this.BASE_URL}/sessions/${sessionId}/mark`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to mark attendance");
    }
  }

  /**
   * POST /attendance/sessions/{id}/quick-count
   * Submit quick head counts (no per-member data).
   */
  static async submitQuickCount(
    sessionId: string,
    payload: QuickCountPayload,
  ): Promise<void> {
    const response = await api.post(
      `${this.BASE_URL}/sessions/${sessionId}/quick-count`,
      payload,
    );
    if (!response.success) {
      throw new Error(response.message || "Failed to submit quick count");
    }
  }

  /**
   * PUT /attendance/sessions/{id}/close
   */
  static async closeSession(id: string): Promise<void> {
    const response = await api.put(`${this.BASE_URL}/sessions/${id}/close`);
    if (!response.success) {
      throw new Error(response.message || "Failed to close session");
    }
  }

  // ─── Reports & Export ──────────────────────────────────────────────────────

  /**
   * GET /attendance/reports
   */
  static async getReports(params: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
  }): Promise<any> {
    const query = new URLSearchParams();
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.groupBy) query.append("groupBy", params.groupBy);
    const response = await api.get(`${this.BASE_URL}/reports?${query.toString()}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch reports");
    }
    return response.data;
  }

  /**
   * GET /attendance/export
   * Note: live Swagger does not document this endpoint — `/attendance/sessions`
   * is the documented list. Kept here for backward compatibility with the UI;
   * will surface a 404 on the live backend until the endpoint is added.
   */
  static async exportSessions(params: {
    startDate?: string;
    endDate?: string;
    type?: string;
  }): Promise<Blob> {
    const query = new URLSearchParams();
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.type) query.append("type", params.type);
    const response = await api.get(
      `${this.BASE_URL}/export?${query.toString()}`,
      { responseType: "blob" },
    );
    if (!response.success) {
      throw new Error(response.message || "Export failed");
    }
    return response.data as Blob;
  }
}
