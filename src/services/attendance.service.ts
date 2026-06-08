// services/attendance.service.ts
import { api } from "@/lib/api";
import type {
  ApiAttendanceSession,
  CreateAttendanceData,
  QuickCountPayload,
} from "@/types/attendance.types";

export class AttendanceService {
  private static BASE_URL = "/attendance";

  // ---------- Sessions ----------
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
    const url = `${this.BASE_URL}/sessions${query.toString() ? `?${query}` : ""}`;
    const response = await api.get(url);
    if (!response.success) throw new Error(response.message || "Failed to fetch sessions");
    return response.data;
  }

  static async getSessionById(id: string): Promise<ApiAttendanceSession> {
    const response = await api.get(`${this.BASE_URL}/sessions/${id}`);
    if (!response.success) throw new Error(response.message || "Session not found");
    return response.data;
  }

  static async createSession(payload: CreateAttendanceData): Promise<ApiAttendanceSession> {
    // Transform CreateAttendanceData to what the API expects
    const apiPayload = {
      title: payload.title,
      sessionType: payload.type,
      sessionDate: payload.date,
      attendanceMode: payload.mode,
      markingMode: "Manual",           // default, can be adjusted later
      description: payload.description,
    };
    const response = await api.post(`${this.BASE_URL}/sessions`, apiPayload);
    if (!response.success) throw new Error(response.message || "Failed to create session");
    return response.data;
  }

  static async deleteSession(id: string): Promise<void> {
    // If backend adds DELETE endpoint, replace this. For now, throw.
    throw new Error("Deletion not supported by API");
  }

  static async closeSession(id: string): Promise<void> {
    const response = await api.put(`${this.BASE_URL}/sessions/${id}/close`);
    if (!response.success) throw new Error(response.message || "Failed to close session");
  }

  static async submitQuickCount(id: string, payload: QuickCountPayload): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/sessions/${id}/quick-count`, payload);
    if (!response.success) throw new Error(response.message || "Failed to submit quick count");
  }

  // ---------- Reports ----------
  static async getReports(params: { startDate?: string; endDate?: string; groupBy?: string }) {
    const query = new URLSearchParams();
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.groupBy) query.append("groupBy", params.groupBy);
    const response = await api.get(`${this.BASE_URL}/reports?${query}`);
    if (!response.success) throw new Error(response.message || "Failed to fetch reports");
    return response.data;
  }

  // ---------- Export ----------
  static async exportSessions(params: { startDate?: string; endDate?: string; type?: string }) {
    const query = new URLSearchParams();
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.type) query.append("type", params.type);
    const response = await api.get(`${this.BASE_URL}/export?${query}`, { responseType: "blob" } as any);
    if (!response.success) throw new Error(response.message || "Export failed");
    return response.data as Blob;
  }
}