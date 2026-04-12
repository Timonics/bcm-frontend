/**
 * attendance.types.ts
 *
 * Type definitions for the Attendance Management module.
 * Includes attendance record types, filters, and statistics.
 */

export type AttendanceType =
  | "General Service"
  | "Band Meeting"
  | "Unit Meeting"
  | "Class Session"
  | "Special Program";

export type AttendanceMode = "Physical" | "Online" | "Hybrid";

export type EventType =
  | "Sunday Service"
  | "Wednesday Service"
  | "Youth Meeting"
  | "Prayer Meeting"
  | "Special Service"
  | "Bible Study"
  | "Choir Practice"
  | "Workers Meeting"
  | "Outreach"
  | "Conference";

export type AttendanceStatus = "Verified" | "Pending" | "Draft";

export interface AttendanceRecord {
  id: string;
  date: string;
  eventType: EventType;
  eventName: string;
  location: string;
  totalAttendance: number;
  adults: number;
  youth: number;
  children: number;
  firstTimers: number;
  notes?: string;
  recordedBy: string;
  status: AttendanceStatus;
  mode?: AttendanceMode;
  bandId?: string;
  bandName?: string;
  unitId?: string;
  unitName?: string;
  classBatchId?: string;
  classBatchName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAttendanceData {
  title: string;
  type: AttendanceType;
  description?: string;
  date: string;
  mode: AttendanceMode;
  bandId?: string;
  bandName?: string;
  unitId?: string;
  unitName?: string;
  classBatchId?: string;
  classBatchName?: string;
}

export interface AttendanceFilters {
  search?: string;
  dateRange?: "all" | "today" | "week" | "month" | "year";
  eventType?: EventType | "all";
  status?: AttendanceStatus | "all";
  attendanceType?: AttendanceType | "all";
}

export interface AttendanceStats {
  totalRecords: number;
  totalAttendance: number;
  averageAttendance: number;
  thisMonthAttendance: number;
  weekTrend: number;
  highestAttendance: {
    count: number;
    eventName: string;
    date: string;
  };
  lowestAttendance: {
    count: number;
    eventName: string;
    date: string;
  };
  adultsCount: number;
  youthCount: number;
  childrenCount: number;
  firstTimersCount: number;
}

export interface Band {
  id: string;
  name: string;
}

export interface Unit {
  id: string;
  name: string;
}

export interface ClassBatch {
  id: string;
  name: string;
}