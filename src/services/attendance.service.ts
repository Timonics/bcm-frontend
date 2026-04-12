/**
 * attendance.service.ts
 *
 * API service layer for the Attendance Management module.
 * All methods return raw data — React Query handles
 * caching, loading states, and error states.
 *
 * TODO: Replace mock implementations with real API calls when backend is ready.
 * Base URL is read from NEXT_PUBLIC_API_URL in .env.local
 */

import { api } from "@/lib/api";
import type {
  AttendanceRecord,
  AttendanceFilters,
  AttendanceStats,
} from "@/types/attendance.types";

// Mock data
import { MOCK_ATTENDANCE_RECORDS, MOCK_ATTENDANCE_STATS } from "@/data/attendance.mock";

/**
 * applyFilters
 * Client-side filter logic used by mock service.
 * Real API will handle filtering server-side.
 * Remove this when connecting real backend.
 */
function applyFilters(
  records: AttendanceRecord[],
  filters: AttendanceFilters
): AttendanceRecord[] {
  return records.filter((record) => {
    /** Search — matches event name, type, or location */
    if (filters.search) {
      const query = filters.search.toLowerCase();
      const matchesName = record.eventName.toLowerCase().includes(query);
      const matchesType = record.eventType.toLowerCase().includes(query);
      const matchesLocation = record.location.toLowerCase().includes(query);
      if (!matchesName && !matchesType && !matchesLocation) return false;
    }

    /** Event Type */
    if (filters.eventType && filters.eventType !== "all") {
      if (record.eventType !== filters.eventType) return false;
    }

    /** Status */
    if (filters.status && filters.status !== "all") {
      if (record.status !== filters.status) return false;
    }

    /** Date Range */
    if (filters.dateRange && filters.dateRange !== "all") {
      const recordDate = new Date(record.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      switch (filters.dateRange) {
        case "today":
          const todayStr = today.toISOString().split("T")[0];
          if (record.date !== todayStr) return false;
          break;
        case "week":
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          if (recordDate < weekAgo) return false;
          break;
        case "month":
          const monthAgo = new Date();
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          if (recordDate < monthAgo) return false;
          break;
        case "year":
          const yearAgo = new Date();
          yearAgo.setFullYear(yearAgo.getFullYear() - 1);
          if (recordDate < yearAgo) return false;
          break;
      }
    }

    return true;
  });
}

export class AttendanceService {
  /**
   * getAttendanceRecords
   * Returns filtered list of attendance records.
   *
   * MOCK: Filters MOCK_ATTENDANCE_RECORDS in memory.
   * Simulates network delay so skeleton loader shows.
   *
   * TODO: Replace with real API call:
   * const response = await api.get<AttendanceApiResponse>(
   *   "/attendance/records",
   *   { params: { ...filters, page, pageSize } }
   * );
   * return response.data;
   */
  static async getAttendanceRecords(
    filters: AttendanceFilters
  ): Promise<AttendanceRecord[]> {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const filtered = applyFilters(MOCK_ATTENDANCE_RECORDS, filters);
    return filtered;
  }

  /**
   * getAttendanceStats
   * Returns summary statistics for attendance.
   *
   * TODO: Replace with:
   * const response = await api.get("/attendance/stats");
   * return response.data;
   */
  static async getAttendanceStats(): Promise<AttendanceStats> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_ATTENDANCE_STATS;
  }

  /**
   * getAttendanceRecordById
   * Returns a single attendance record by ID.
   *
   * TODO: Replace with:
   * const response = await api.get(`/attendance/records/${id}`);
   * return response.data;
   */
  static async getAttendanceRecordById(id: string): Promise<AttendanceRecord | null> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const record = MOCK_ATTENDANCE_RECORDS.find((r) => r.id === id);
    return record || null;
  }

  /**
   * createAttendanceRecord
   * Creates a new attendance record.
   *
   * TODO: Replace with:
   * const response = await api.post("/attendance/records", data);
   * return response.data;
   */
  static async createAttendanceRecord(
    data: Partial<AttendanceRecord>
  ): Promise<AttendanceRecord> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newRecord: AttendanceRecord = {
      id: `att${Date.now()}`,
      date: data.date || new Date().toISOString().split("T")[0],
      eventType: data.eventType || "Sunday Service",
      eventName: data.eventName || "",
      location: data.location || "",
      totalAttendance: data.totalAttendance || 0,
      adults: data.adults || 0,
      youth: data.youth || 0,
      children: data.children || 0,
      firstTimers: data.firstTimers || 0,
      notes: data.notes,
      recordedBy: data.recordedBy || "Admin User",
      status: data.status || "Pending",
    };

    return newRecord;
  }

  /**
   * updateAttendanceRecord
   * Updates an existing attendance record.
   *
   * TODO: Replace with:
   * const response = await api.put(`/attendance/records/${id}`, data);
   * return response.data;
   */
  static async updateAttendanceRecord(
    id: string,
    data: Partial<AttendanceRecord>
  ): Promise<AttendanceRecord> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const existing = MOCK_ATTENDANCE_RECORDS.find((r) => r.id === id);
    if (!existing) throw new Error("Attendance record not found");

    return {
      ...existing,
      ...data,
    };
  }

  /**
   * deleteAttendanceRecord
   * Deletes an attendance record.
   *
   * TODO: Replace with:
   * await api.delete(`/attendance/records/${id}`);
   */
  static async deleteAttendanceRecord(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 800));
  }

  /**
   * exportAttendanceRecords
   * Exports attendance records as CSV.
   *
   * TODO: Replace with actual API export endpoint
   */
  static async exportAttendanceRecords(filters: AttendanceFilters): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const csvContent = "Date,Event Name,Event Type,Location,Total Attendance,Adults,Youth,Children,First Timers,Status\n";
    const records = await this.getAttendanceRecords(filters);
    const rows = records.map((r) =>
      `${r.date},${r.eventName},${r.eventType},${r.location},${r.totalAttendance},${r.adults},${r.youth},${r.children},${r.firstTimers},${r.status}`
    ).join("\n");
    return new Blob([csvContent + rows], { type: "text/csv" });
  }
}