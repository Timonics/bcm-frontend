"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AttendanceService } from "@/services/attendance.service";
import type {
  ApiAttendanceSession,
  AttendanceRecord,
  CreateAttendanceData,
  AttendanceStats,
} from "@/types/attendance.types";

// Helper: Convert API session to UI record
const mapSessionToRecord = (
  session: ApiAttendanceSession,
): AttendanceRecord => {
  let status: "Verified" | "Pending" | "Draft" = "Pending";
  if (session.status === "closed") status = "Verified";
  if (session.status === "open") status = "Pending";

  const totalCount = session.totalCount || 0;

  return {
    id: session.id,
    date: session.date || session.sessionDate,
    eventName: session.title,
    eventType: session.sessionType,
    location: session.attendanceMode,
    totalAttendance: totalCount,
    adults: totalCount,
    youth: 0,
    children: 0,
    firstTimers: 0,
    status,
    notes: session.description,
    mode: session.attendanceMode,
  };
};

// Helper: compute stats from records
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
    (r) => new Date(r.date) >= firstOfMonth,
  );
  const thisMonthAttendance = thisMonthRecords.reduce(
    (sum, r) => sum + r.totalAttendance,
    0,
  );

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const lastWeekRecords = records.filter(
    (r) => new Date(r.date) >= oneWeekAgo && new Date(r.date) < now,
  );
  const lastWeekTotal = lastWeekRecords.reduce(
    (sum, r) => sum + r.totalAttendance,
    0,
  );
  const thisWeekTotal = records
    .filter((r) => new Date(r.date) >= oneWeekAgo)
    .reduce((sum, r) => sum + r.totalAttendance, 0);
  const weekTrend = lastWeekTotal
    ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100
    : 0;

  let highest: AttendanceStats["highestAttendance"] = {
    count: 0,
    eventName: "",
    date: "",
  };
  let lowest: AttendanceStats["lowestAttendance"] = {
    count: 0,
    eventName: "",
    date: "",
  };

  if (records.length > 0) {
    lowest = {
      count: records[0].totalAttendance,
      eventName: records[0].eventName,
      date: records[0].date,
    };
  }

  for (const r of records) {
    if (r.totalAttendance > highest.count) {
      highest = {
        count: r.totalAttendance,
        eventName: r.eventName,
        date: r.date,
      };
    }

    if (r.totalAttendance < lowest.count) {
      lowest = {
        count: r.totalAttendance,
        eventName: r.eventName,
        date: r.date,
      };
    }
  }

  const averageAttendance = totalRecords
    ? totalAttendance / totalRecords
    : 0;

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

export function useAttendance() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<
    "all" | "today" | "week" | "month" | "year"
  >("all");
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null,
  );

  const getDateParams = () => {
    const now = new Date();
    let startDate: string | undefined;
    let endDate: string | undefined;

    if (dateRange === "today") {
      startDate = now.toISOString().slice(0, 10);
      endDate = startDate;
    } else if (dateRange === "week") {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      startDate = weekAgo.toISOString().slice(0, 10);
      endDate = now.toISOString().slice(0, 10);
    } else if (dateRange === "month") {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      startDate = monthAgo.toISOString().slice(0, 10);
      endDate = now.toISOString().slice(0, 10);
    } else if (dateRange === "year") {
      const yearAgo = new Date(now);
      yearAgo.setFullYear(now.getFullYear() - 1);
      startDate = yearAgo.toISOString().slice(0, 10);
      endDate = now.toISOString().slice(0, 10);
    }
    // For "all", both startDate and endDate remain undefined → no date filter

    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateParams();
  const typeFilterAPI = eventTypeFilter !== "all" ? eventTypeFilter : undefined;
  const statusAPI =
    statusFilter !== "all"
      ? statusFilter === "Verified"
        ? "closed"
        : "open"
      : undefined;

  const {
    data: sessions,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["attendance", startDate, endDate, typeFilterAPI, statusAPI],
    queryFn: () =>
      AttendanceService.getSessions({
        startDate,
        endDate,
        type: typeFilterAPI,
        status: statusAPI,
      }),
    staleTime: 3 * 60 * 1000,
  });

  const allRecords: AttendanceRecord[] = useMemo(() => {
    if (!sessions) return [];
    return sessions.map(mapSessionToRecord);
  }, [sessions]);

  const filteredRecords = useMemo(() => {
    let records = allRecords;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      records = records.filter(
        (r) =>
          r.eventName.toLowerCase().includes(q) ||
          r.eventType.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q),
      );
    }
    return records;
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

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: CreateAttendanceData) =>
      AttendanceService.createSession(payload),
    onSuccess: () => {
      toast.success("Attendance session created");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      setIsCreateModalOpen(false);
    },
    onError: (error: any) => toast.error(error.message || "Creation failed"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => AttendanceService.closeSession(id),
    onSuccess: () => {
      toast.success("Session closed");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      setIsEditModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error.message || "Failed to close session"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => AttendanceService.deleteSession(id),
    onSuccess: () => {
      toast.success("Session deleted");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      setIsEditModalOpen(false);
    },
    onError: (error: any) => toast.error(error.message || "Delete failed"),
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
    onError: (error: any) => toast.error(error.message || "Export failed"),
  });

  const createRecord = (data: CreateAttendanceData) => {
    createMutation.mutate(data);
  };

  const updateRecord = ({
    id,
    data,
  }: {
    id: string;
    data: Partial<AttendanceRecord>;
  }) => {
    if (data.status === "Verified") {
      updateMutation.mutate({ id });
    }
  };

  const deleteRecord = (id: string) => deleteMutation.mutate(id);
  const exportRecords = () => exportMutation.mutate();

  return {
    records: filteredRecords,
    stats,
    isLoading,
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
  };
}
