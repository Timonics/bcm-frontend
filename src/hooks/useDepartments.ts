// hooks/useDepartments.ts
"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DepartmentsService } from "@/services/departments.service";
import type {
  DepartmentOverviewResponseDto,
  DepartmentCategory,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  AddDepartmentMemberDto,
} from "@/types/departments-api.types";
import { queryKeys } from "@/lib/query-keys";

export interface DepartmentFilters {
  search: string;
  status: "all" | "active" | "archived";
  category: "all" | DepartmentCategory;
}

export const DEPARTMENT_CATEGORIES: DepartmentCategory[] = [
  "Ministry",
  "Administrative",
  "Support",
  "Outreach",
];

export function useDepartments() {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<DepartmentFilters>({
    search: "",
    status: "all",
    category: "all",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const { data: departments, isLoading, error } = useQuery({
    queryKey: queryKeys.departments.list({ search: filters.search }),
    queryFn: () =>
      DepartmentsService.getDepartments({ search: filters.search || undefined }),
  });

  const { data: stats } = useQuery({
    queryKey: queryKeys.departments.overview(),
    queryFn: () => DepartmentsService.getStats(),
  });

  const filteredDepartments = useMemo(() => {
    if (!departments) return [];
    return departments.filter((d) => {
      if (filters.status !== "all" && d.status !== filters.status) return false;
      if (filters.category !== "all" && d.category !== filters.category) return false;
      return true;
    });
  }, [departments, filters.status, filters.category]);

  const totalItems = filteredDepartments.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pageItems = useMemo(
    () => filteredDepartments.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredDepartments, currentPage, pageSize],
  );

  const createMutation = useMutation({
    mutationFn: (payload: CreateDepartmentDto) => DepartmentsService.createDepartment(payload),
    onSuccess: () => {
      toast.success("Department created");
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create department"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDepartmentDto }) =>
      DepartmentsService.updateDepartment(id, payload),
    onSuccess: () => {
      toast.success("Department updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update department"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => DepartmentsService.deleteDepartment(id),
    onSuccess: () => {
      toast.success("Department deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete department"),
  });

  const clearFilters = () => {
    setFilters({ search: "", status: "all", category: "all" });
    setCurrentPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.search) c++;
    if (filters.status !== "all") c++;
    if (filters.category !== "all") c++;
    return c;
  }, [filters]);

  return {
    departments: pageItems,
    allDepartments: departments ?? [],
    stats: stats ?? {
      totalDepartments: 0,
      activeDepartments: 0,
      totalUnits: 0,
      totalMembers: 0,
      withAlerts: 0,
    },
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
    createDepartment: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateDepartment: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteDepartment: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

export function useDepartmentDetail(departmentId: string) {
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: queryKeys.departments.detail(departmentId),
    queryFn: () => DepartmentsService.getDepartmentById(departmentId),
    enabled: !!departmentId,
  });

  const members = useQuery({
    queryKey: queryKeys.departments.members(departmentId),
    queryFn: () => DepartmentsService.getDepartmentMembers(departmentId),
    enabled: !!departmentId,
  });

  const leadership = useQuery({
    queryKey: queryKeys.departments.leadership(departmentId),
    queryFn: () => DepartmentsService.getDepartmentLeadership(departmentId),
    enabled: !!departmentId,
  });

  const units = useQuery({
    queryKey: queryKeys.departments.childUnits(departmentId),
    queryFn: () => DepartmentsService.getDepartmentUnits(departmentId),
    enabled: !!departmentId,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateDepartmentDto) =>
      DepartmentsService.updateDepartment(departmentId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.departments.detail(departmentId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => DepartmentsService.deleteDepartment(departmentId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.departments.detail(departmentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (payload: AddDepartmentMemberDto) =>
      DepartmentsService.addMember(departmentId, payload),
    onSuccess: () => {
      toast.success("Member added");
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.members(departmentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.detail(departmentId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add member"),
  });

  const addUnitMutation = useMutation({
    mutationFn: (unitId: string) => DepartmentsService.addUnitToDepartment(departmentId, unitId),
    onSuccess: () => {
      toast.success("Unit added");
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.childUnits(departmentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.detail(departmentId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add unit"),
  });

  return {
    ...detail,
    members,
    leadership,
    units,
    updateDepartment: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteDepartment: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,
    addUnit: addUnitMutation.mutateAsync,
    isAddingUnit: addUnitMutation.isPending,
  };
}
