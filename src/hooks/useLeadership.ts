// hooks/useLeadership.ts
"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LeadershipService } from "@/services/leadership.service";
import type {
  LeadershipAssignmentResponseDto,
  LeadershipRoleResponseDto,
  LeadershipOverviewResponseDto,
  LeadershipCategory,
  LeadershipScopeEntity,
  LeadershipAssignmentStatus,
  LeadershipStatusBadge,
  CreateLeadershipRoleDto,
  UpdateLeadershipRoleDto,
  AssignLeadershipDto,
  UpdateLeadershipAssignmentDto,
} from "@/types/leadership-api.types";
import { queryKeys } from "@/lib/query-keys";

export interface LeadershipFilters {
  search: string;
  category: "all" | LeadershipCategory;
  scopeEntity: "all" | LeadershipScopeEntity;
  leadershipStatus: "all" | LeadershipAssignmentStatus;
  statusBadge: "all" | LeadershipStatusBadge;
}

export const LEADERSHIP_CATEGORIES: LeadershipCategory[] = [
  "SIC",
  "BAND",
  "UNIT",
  "CLASS",
  "COMMITTEE",
  "DEPARTMENT",
];

export const LEADERSHIP_SCOPE_ENTITIES: { value: LeadershipScopeEntity; label: string }[] = [
  { value: "CHURCH", label: "Church" },
  { value: "BAND", label: "Band" },
  { value: "UNIT", label: "Unit" },
  { value: "CLASS_BATCH", label: "Class Batch" },
  { value: "PROJECT", label: "Project" },
  { value: "DEPARTMENT", label: "Department" },
];

export function useLeadership() {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<LeadershipFilters>({
    search: "",
    category: "all",
    scopeEntity: "all",
    leadershipStatus: "all",
    statusBadge: "all",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;

  const apiParams = useMemo(
    () => ({
      search: filters.search || undefined,
      category: filters.category === "all" ? undefined : filters.category,
      scopeEntity: filters.scopeEntity === "all" ? undefined : filters.scopeEntity,
      leadershipStatus:
        filters.leadershipStatus === "all"
          ? undefined
          : filters.leadershipStatus,
      statusBadge: filters.statusBadge === "all" ? undefined : filters.statusBadge,
      page: currentPage,
      limit: pageSize,
    }),
    [filters, currentPage],
  );

  const { data: assignments, isLoading } = useQuery({
    queryKey: queryKeys.leadership.assignments(
      apiParams as unknown as Record<string, unknown>,
    ),
    queryFn: () => LeadershipService.getAssignments(apiParams),
  });

  const { data: overview } = useQuery({
    queryKey: queryKeys.leadership.overview(),
    queryFn: () => LeadershipService.getOverview(),
  });

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: queryKeys.leadership.roles({}),
    queryFn: () => LeadershipService.getRoles(),
  });

  const totalItems = assignments?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // ─── Mutations ────────────────────────────────────────────────────────────
  const createRoleMutation = useMutation({
    mutationFn: (payload: CreateLeadershipRoleDto) => LeadershipService.createRole(payload),
    onSuccess: () => {
      toast.success("Role created");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.roles({}) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create role"),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLeadershipRoleDto }) =>
      LeadershipService.updateRole(id, payload),
    onSuccess: () => {
      toast.success("Role updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update role"),
  });

  const deleteRoleMutation = useMutation({
    mutationFn: (id: string) => LeadershipService.deleteRole(id),
    onSuccess: () => {
      toast.success("Role deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete role"),
  });

  const createAssignmentMutation = useMutation({
    mutationFn: (payload: AssignLeadershipDto) =>
      LeadershipService.createAssignment(payload),
    onSuccess: () => {
      toast.success("Assignment created");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to assign role"),
  });

  const updateAssignmentMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLeadershipAssignmentDto }) =>
      LeadershipService.updateAssignment(id, payload),
    onSuccess: () => {
      toast.success("Assignment updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update assignment"),
  });

  const deleteAssignmentMutation = useMutation({
    mutationFn: (id: string) => LeadershipService.deleteAssignment(id),
    onSuccess: () => {
      toast.success("Assignment removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to remove assignment"),
  });

  const exportMutation = useMutation({
    mutationFn: () => LeadershipService.exportAssignments(apiParams),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leadership_export_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Export started");
    },
    onError: (e: any) => toast.error(e?.message || "Export failed"),
  });

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "all",
      scopeEntity: "all",
      leadershipStatus: "all",
      statusBadge: "all",
    });
    setCurrentPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.search) c++;
    if (filters.category !== "all") c++;
    if (filters.scopeEntity !== "all") c++;
    if (filters.leadershipStatus !== "all") c++;
    if (filters.statusBadge !== "all") c++;
    return c;
  }, [filters]);

  return {
    assignments: assignments ?? [],
    roles: roles ?? [],
    rolesLoading,
    overview: overview ?? {
      totalActiveLeaders: 0,
      rolesExpiringSoon: 0,
      vacantPositions: 0,
      expiredPositions: 0,
    },
    isLoading,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    currentPage,
    setPage: setCurrentPage,
    totalPages,
    totalItems,
    createRole: createRoleMutation.mutateAsync,
    isCreatingRole: createRoleMutation.isPending,
    updateRole: updateRoleMutation.mutateAsync,
    isUpdatingRole: updateRoleMutation.isPending,
    deleteRole: deleteRoleMutation.mutateAsync,
    isDeletingRole: deleteRoleMutation.isPending,
    createAssignment: createAssignmentMutation.mutateAsync,
    isCreatingAssignment: createAssignmentMutation.isPending,
    updateAssignment: updateAssignmentMutation.mutateAsync,
    isUpdatingAssignment: updateAssignmentMutation.isPending,
    deleteAssignment: deleteAssignmentMutation.mutateAsync,
    isDeletingAssignment: deleteAssignmentMutation.isPending,
    exportAssignments: exportMutation.mutate,
    isExporting: exportMutation.isPending,
  };
}
