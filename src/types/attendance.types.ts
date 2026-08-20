export type SessionType =
  | "General Service"
  | "Band Meeting"
  | "Unit Meeting"
  | "Class Session"
  | "Special Program";
export type AttendanceMode = "Physical" | "Online" | "Hybrid";
export type AttendanceMarkingMode = "Manual" | "Automatic";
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

// Status values returned by the live backend — "open" / "closed".
// The UI surfaces these as "Pending" / "Verified" respectively.
export type ApiSessionStatus = "open" | "closed";

// ─── Raw API session (assumed shape — Swagger GET response is undocumented) ──
export interface ApiAttendanceSession {
  id: string;
  title: string;
  sessionType: string;
  sessionDate: string;
  date?: string;
  attendanceMode: string;
  markingMode?: string;
  entityId?: string;
  description?: string;
  status: ApiSessionStatus | string;
  totalCount?: number;
  maleCount?: number;
  femaleCount?: number;
  createdBy?: string | { id: string; name: string; email: string };
  createdAt?: string;
  updatedAt?: string;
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

// ─── UI record (what the page and modals use) ─────────────────────────────────
export interface AttendanceRecord {
  id: string;
  date: string;
  eventName: string;
  eventType: string;
  location: string;
  totalAttendance: number;
  adults: number;
  youth: number;
  children: number;
  firstTimers: number;
  status: AttendanceStatus;
  notes?: string;
  mode?: string;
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

// ─── Payload for creating a session (matches API) ────────────────────────────
export interface CreateAttendanceData {
  title: string;
  type: SessionType;
  description?: string;
  date: string;
  mode: AttendanceMode;
  markingMode?: AttendanceMarkingMode;
  entityId?: string;
}

// ─── POST /attendance/sessions/{id}/mark (MarkAttendanceDto) ─────────────────
export interface MarkAttendancePayload {
  attendees: Array<{
    memberId: string;
    status: string; // "present" | "absent" | "late"
    timestamp?: string;
  }>;
}

// ─── POST /attendance/sessions/{id}/quick-count (SubmitQuickCountDto) ─────────
export interface QuickCountPayload {
  maleCount: number;
  femaleCount: number;
  totalCount: number;
}
