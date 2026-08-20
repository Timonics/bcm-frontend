"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AttendanceService } from "@/services/attendance.service";
import type {
  ApiAttendanceSession,
  AttendanceRecord,
  AttendanceStatus,
  CreateAttendanceData,
  AttendanceStats,
  MarkAttendancePayload,
  QuickCountPayload,
} from "@/types/attendance.types";
import { queryKeys } from "@/lib/query-keys";

// ─── Helpers ────────────────────────────────────────────────────────────────
const mapSessionToRecord = (session: ApiAttendanceSession): AttendanceRecord => {
  const status: AttendanceStatus =
    session.status === "closed" ? "Verified" : "Pending";
  const totalCount = session.totalCount ?? 0;
  const maleCount = session.maleCount ?? 0;
  const femaleCount = session.femaleCount ?? 0;
  return {
    id: session.id,
    date: session.sessionDate ?? session.date ?? "",
    eventName: session.title,
    eventType: session.sessionType,
    location: session.attendanceMode,
    totalAttendance: totalCount,
    adults: maleCount + femaleCount || totalCount,
    youth: 0,
    children: 0,
    firstTimers: 0,
    status,
    notes: session.description,
    mode: session.attendanceMode,
    recordedBy:
      typeof session.createdBy === "string" ? session.createdBy : session.createdBy?.name,
  };
};

const computeStats = (records: AttendanceRecord[]): AttendanceStats => {
  const totalRecords = records.length;
  const totalAttendance = records.reduce((sum, r) => sum + r.totalAttendance, 0);
  const adultsCount = records.reduce((sum, r) => sum + r.adults, 0);
  const youthCount = records.reduce((sum, r) => sum + r.youth, 0);
  const childrenCount = records.reduce((sum, r) => sum + r.children, 0);
  const firstTimersCount = records.reduce((sum, r) => sum + r.firstTimers, 0);

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonthRecords = records.filter(
    (r) => r.date && new Date(r.date) >= firstOfMonth,
  );
  const thisMonthAttendance = thisMonthRecords.reduce(
    (sum, r) => sum + r.totalAttendance,
    0,
  );

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const lastWeekRecords = records.filter(
    (r) => r.date && new Date(r.date) >= oneWeekAgo && new Date(r.date) < now,
  );
  const thisWeekRecords = records.filter(
    (r) => r.date && new Date(r.date) >= oneWeekAgo,
  );
  const lastWeekTotal = lastWeekRecords.reduce(
    (sum, r) => sum + r.totalAttendance,
    0,
  );
  const thisWeekTotal = thisWeekRecords.reduce(
    (sum, r) => sum + r.totalAttendance,
    0,
  );
  const weekTrend = lastWeekTotal
    ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100
    : 0;

  let highest: AttendanceStats["highestAttendance"] = { count: 0, eventName: "", date: "" };
  let lowest: AttendanceStats["lowestAttendance"] = {
    count: Number.MAX_SAFE_INTEGER,
    eventName: "",
    date: "",
  };

  for (const r of records) {
    if (r.totalAttendance > highest.count) {
      highest = { count: r.totalAttendance, eventName: r.eventName, date: r.date };
    }
    if (r.totalAttendance < lowest.count) {
      lowest = { count: r.totalAttendance, eventName: r.eventName, date: r.date };
    }
  }
  if (lowest.count === Number.MAX_SAFE_INTEGER) {
    lowest = { count: 0, eventName: "", date: "" };
  }

  const averageAttendance = totalRecords ? totalAttendance / totalRecords : 0;

  return {
    totalRecords,
    totalAttendance,
    thisMonthAttendance,
    weekTrend,
    highestAttendance: highest,
    lowestAttendance: lowest,
    averageAttendance,
    adultsCount,
    youthCount,
    childrenCount,
    firstTimersCount,
  };
};

// ─── Hook ──────────────────────────────────────────────────────────────────
export function useAttendance() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month" | "year">("all");
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  // ─── Date range → query params ────────────────────────────────────────────
  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    let start: string | undefined;
    let end: string | undefined;
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    if (dateRange === "today") {
      start = end = iso(now);
    } else if (dateRange === "week") {
      const w = new Date(now);
      w.setDate(now.getDate() - 7);
      start = iso(w);
      end = iso(now);
    } else if (dateRange === "month") {
      const m = new Date(now);
      m.setMonth(now.getMonth() - 1);
      start = iso(m);
      end = iso(now);
    } else if (dateRange === "year") {
      const y = new Date(now);
      y.setFullYear(now.getFullYear() - 1);
      start = iso(y);
      end = iso(now);
    }
    return { startDate: start, endDate: end };
  }, [dateRange]);

  const typeFilterAPI = eventTypeFilter !== "all" ? eventTypeFilter : undefined;
  const statusAPI =
    statusFilter === "Verified"
      ? "closed"
      : statusFilter === "Pending"
        ? "open"
        : undefined;

  const filters = {
    startDate,
    endDate,
    type: typeFilterAPI,
    status: statusAPI,
  };

  // ─── List query ───────────────────────────────────────────────────────────
  const {
    data: sessions,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.attendance.sessions(filters as Record<string, unknown>),
    queryFn: () => AttendanceService.getSessions(filters),
  });

  const allRecords: AttendanceRecord[] = useMemo(() => {
    if (!sessions) return [];
    return sessions.map(mapSessionToRecord);
  }, [sessions]);

  const filteredRecords = useMemo(() => {
    if (!searchQuery) return allRecords;
    const q = searchQuery.toLowerCase();
    return allRecords.filter(
      (r) =>
        r.eventName.toLowerCase().includes(q) ||
        r.eventType.toLowerCase().includes(q) ||
        (r.location || "").toLowerCase().includes(q),
    );
  }, [allRecords, searchQuery]);

  const stats = useMemo(() => computeStats(filteredRecords), [filteredRecords]);

  const activeFilterCount = (() => {
    let count = 0;
    if (searchQuery) count++;
    if (dateRange !== "all") count++;
    if (eventTypeFilter !== "all") count++;
    if (statusFilter !== "all") count++;
    return count;
  })();

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange("all");
    setEventTypeFilter("all");
    setStatusFilter("all");
  };

  // ─── Mutations ────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (payload: CreateAttendanceData) =>
      AttendanceService.createSession(payload),
    onSuccess: () => {
      toast.success("Attendance session created");
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.sessions({}) });
      setIsCreateModalOpen(false);
    },
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) => AttendanceService.closeSession(id),
    onSuccess: () => {
      toast.success("Session closed");
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all() });
      setIsEditModalOpen(false);
    },
  });

  const markAttendanceMutation = useMutation({
    mutationFn: ({
      sessionId,
      payload,
    }: {
      sessionId: string;
      payload: MarkAttendancePayload;
    }) => AttendanceService.markAttendance(sessionId, payload),
    onSuccess: (_data, { sessionId }) => {
      toast.success("Attendance marked");
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.session(sessionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all() });
    },
  });

  const quickCountMutation = useMutation({
    mutationFn: ({ sessionId, payload }: { sessionId: string; payload: QuickCountPayload }) =>
      AttendanceService.submitQuickCount(sessionId, payload),
    onSuccess: (_data, { sessionId }) => {
      toast.success("Quick count submitted");
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.session(sessionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all() });
    },
  });

  const exportMutation = useMutation({
    mutationFn: () =>
      AttendanceService.exportSessions({
        startDate,
        endDate,
        type: typeFilterAPI,
      }),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance_export_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Export started");
    },
    onError: (error: any) =>
      toast.error(error.message || "Export endpoint not available — live API does not expose /attendance/export"),
  });

  // ─── Adapter functions for the page ──────────────────────────────────────
  const createRecord = (data: CreateAttendanceData) => createMutation.mutate(data);
  const updateRecord = ({ id }: { id: string; data: Partial<AttendanceRecord> }) =>
    closeMutation.mutate(id);
  const deleteRecord = (_id: string) => {
    // The live API does not expose DELETE /attendance/sessions/{id}.
    // Sessions are closed via PUT /close. Surface a clear message instead.
    toast.error("Sessions can be closed, not deleted. Use the Close action.");
  };
  const exportRecords = () => exportMutation.mutate();

  return {
    records: filteredRecords,
    stats,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    dateRange,
    setDateRange,
    eventTypeFilter,
    setEventTypeFilter,
    statusFilter,
    setStatusFilter,
    activeFilterCount,
    clearFilters,
    openMenuId,
    setOpenMenuId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedRecord,
    setSelectedRecord,
    createRecord,
    updateRecord,
    deleteRecord,
    exportRecords,
    // Phase 3 additions
    markAttendance: markAttendanceMutation.mutateAsync,
    isMarkingAttendance: markAttendanceMutation.isPending,
    submitQuickCount: quickCountMutation.mutateAsync,
    isSubmittingQuickCount: quickCountMutation.isPending,
    closeSession: closeMutation.mutateAsync,
    isClosing: closeMutation.isPending,
  };
}

// Single-session detail hook for the [id] page
export function useAttendanceSession(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.attendance.session(sessionId),
    queryFn: () => AttendanceService.getSessionById(sessionId),
    enabled: !!sessionId,
  });
}
