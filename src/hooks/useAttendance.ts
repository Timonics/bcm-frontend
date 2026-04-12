    /**
 * useAttendance.ts
 *
 * Custom hook for managing attendance data.
 * Uses React Query for caching, loading states.
 * Handles filtering and data fetching.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { AttendanceService } from "@/services/attendance.service";
import type {
  AttendanceRecord,
  AttendanceFilters,
  AttendanceStats,
  EventType,
  AttendanceStatus,
} from "@/types/attendance.types";

export function useAttendance() {
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month" | "year">("all");
  const [eventTypeFilter, setEventTypeFilter] = useState<EventType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | "all">("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Build filters object
  const filters: AttendanceFilters = useMemo(() => {
    return {
      search: searchQuery || undefined,
      dateRange,
      eventType: eventTypeFilter,
      status: statusFilter,
    };
  }, [searchQuery, dateRange, eventTypeFilter, statusFilter]);

  // Fetch attendance records
  const {
    data: records = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["attendance", filters],
    queryFn: () => AttendanceService.getAttendanceRecords(filters),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch stats
  const {
    data: stats,
    isLoading: isLoadingStats,
  } = useQuery({
    queryKey: ["attendance-stats"],
    queryFn: () => AttendanceService.getAttendanceStats(),
    staleTime: 10 * 60 * 1000,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: Partial<AttendanceRecord>) =>
      AttendanceService.createAttendanceRecord(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-stats"] });
      setIsCreateModalOpen(false);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AttendanceRecord> }) =>
      AttendanceService.updateAttendanceRecord(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-stats"] });
      setIsEditModalOpen(false);
      setSelectedRecord(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => AttendanceService.deleteAttendanceRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-stats"] });
    },
  });

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: () => AttendanceService.exportAttendanceRecords(filters),
  });

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery) count++;
    if (dateRange !== "all") count++;
    if (eventTypeFilter !== "all") count++;
    if (statusFilter !== "all") count++;
    return count;
  }, [searchQuery, dateRange, eventTypeFilter, statusFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange("all");
    setEventTypeFilter("all");
    setStatusFilter("all");
  };

  const defaultStats: AttendanceStats = {
    totalRecords: 0,
    totalAttendance: 0,
    averageAttendance: 0,
    thisMonthAttendance: 0,
    weekTrend: 0,
    highestAttendance: { count: 0, eventName: "", date: "" },
    lowestAttendance: { count: 0, eventName: "", date: "" },
    adultsCount: 0,
    youthCount: 0,
    childrenCount: 0,
    firstTimersCount: 0,
  };

  return {
    records,
    stats: stats || defaultStats,
    isLoading: isLoading || isLoadingStats,
    isError,
    error,
    filters,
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
    createRecord: createMutation.mutate,
    updateRecord: updateMutation.mutate,
    deleteRecord: deleteMutation.mutate,
    exportRecords: exportMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isExporting: exportMutation.isPending,
  };
}