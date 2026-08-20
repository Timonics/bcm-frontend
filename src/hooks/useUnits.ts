// hooks/useUnits.ts
"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UnitsService } from "@/services/units.service";
import type {
  UnitOverviewResponseDto,
  CreateUnitDto,
  UpdateUnitDto,
  AddUnitMemberDto,
  AssignUnitLeadershipDto,
} from "@/types/units-api.types";
import { queryKeys } from "@/lib/query-keys";

export interface UnitFilters {
  search: string;
  status: "all" | "active" | "archived";
}

export function useUnits() {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<UnitFilters>({
    search: "",
    status: "all",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const { data: units, isLoading, error } = useQuery({
    queryKey: queryKeys.units.list({ search: filters.search }),
    queryFn: () => UnitsService.getUnits({ search: filters.search || undefined }),
  });

  const { data: stats } = useQuery({
    queryKey: queryKeys.units.overview(),
    queryFn: () => UnitsService.getStats(),
  });

  const filteredUnits = useMemo(() => {
    if (!units) return [];
    return units.filter((u) => {
      if (filters.status !== "all" && u.status !== filters.status) return false;
      return true;
    });
  }, [units, filters.status]);

  const totalItems = filteredUnits.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pageItems = useMemo(
    () => filteredUnits.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredUnits, currentPage, pageSize],
  );

  const createMutation = useMutation({
    mutationFn: (payload: CreateUnitDto) => UnitsService.createUnit(payload),
    onSuccess: () => {
      toast.success("Unit created");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create unit"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUnitDto }) =>
      UnitsService.updateUnit(id, payload),
    onSuccess: () => {
      toast.success("Unit updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update unit"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => UnitsService.deleteUnit(id),
    onSuccess: () => {
      toast.success("Unit deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete unit"),
  });

  const clearFilters = () => {
    setFilters({ search: "", status: "all" });
    setCurrentPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.search) c++;
    if (filters.status !== "all") c++;
    return c;
  }, [filters]);

  return {
    units: pageItems,
    allUnits: units ?? [],
    stats: stats ?? { totalUnits: 0, totalMembers: 0, leadershipAlerts: 0, activeUnits: 0 },
    isLoading,
    error,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    currentPage,
    setPage: setCurrentPage,
    totalPages,
    totalItems,
    createUnit: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateUnit: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteUnit: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

export function useUnitDetail(unitId: string) {
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: queryKeys.units.detail(unitId),
    queryFn: () => UnitsService.getUnitById(unitId),
    enabled: !!unitId,
  });

  const members = useQuery({
    queryKey: queryKeys.units.members(unitId),
    queryFn: () => UnitsService.getUnitMembers(unitId),
    enabled: !!unitId,
  });

  const leadership = useQuery({
    queryKey: queryKeys.units.leadership(unitId),
    queryFn: () => UnitsService.getUnitLeadership(unitId),
    enabled: !!unitId,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateUnitDto) => UnitsService.updateUnit(unitId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.units.detail(unitId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => UnitsService.deleteUnit(unitId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.units.detail(unitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all() });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (payload: AddUnitMemberDto) => UnitsService.addMember(unitId, payload),
    onSuccess: () => {
      toast.success("Member added");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.members(unitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.units.detail(unitId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add member"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => UnitsService.removeMember(unitId, memberId),
    onSuccess: () => {
      toast.success("Member removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.members(unitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.units.detail(unitId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to remove member"),
  });

  const assignLeadershipMutation = useMutation({
    mutationFn: (payload: AssignUnitLeadershipDto) =>
      UnitsService.assignLeadership(unitId, payload),
    onSuccess: () => {
      toast.success("Leadership assigned");
      queryClient.invalidateQueries({ queryKey: queryKeys.units.leadership(unitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.units.detail(unitId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to assign leadership"),
  });

  return {
    ...detail,
    members,
    leadership,
    updateUnit: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteUnit: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,
    removeMember: removeMemberMutation.mutateAsync,
    isRemovingMember: removeMemberMutation.isPending,
    assignLeadership: assignLeadershipMutation.mutateAsync,
    isAssigningLeadership: assignLeadershipMutation.isPending,
  };
}
