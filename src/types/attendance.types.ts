export type SessionType =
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

// Raw API session (from backend)
export interface ApiAttendanceSession {
  id: string;
  title: string;
  sessionType: SessionType;
  sessionDate: string;
  date?: string; // for backward compatibility, if sessionDate is missing
  attendanceMode: AttendanceMode;
  markingMode: "Manual" | "QR" | "MemberList";
  entityId?: string;
  description?: string;
  status: "open" | "closed";
  totalCount?: number;
  maleCount?: number;
  femaleCount?: number;
  createdBy:
    | {
        id: string;
        name: string;
        email: string;
      }
    | string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceStats {
  totalRecords: number;
  totalAttendance: number;
  thisMonthAttendance: number;
  weekTrend: number;
  highestAttendance: { count: number; eventName: string; date: string };
  lowestAttendance: { count: number; eventName: string; date: string };
  averageAttendance: number;
  adultsCount: number;
  youthCount: number;
  childrenCount: number;
  firstTimersCount: number;
}

// UI record (what the page and modals use)
export interface AttendanceRecord {
  id: string;
  date: string;
  eventName: string;
  eventType: SessionType;
  location: string;
  totalAttendance: number;
  adults: number;
  youth: number;
  children: number;
  firstTimers: number;
  status: "Verified" | "Pending" | "Draft";
  notes?: string;
  mode?: AttendanceMode;
  bandId?: string;
  bandName?: string;
  unitId?: string;
  unitName?: string;
  classBatchId?: string;
  classBatchName?: string;
  recordedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Payload for creating a session (matches API)
export interface CreateAttendanceData {
  title: string;
  type: SessionType;
  description?: string;
  date: string;
  mode: AttendanceMode;
}

// ✅ Add this – for quick count submission
export interface QuickCountPayload {
  maleCount: number;
  femaleCount: number;
  totalCount: number;
}
