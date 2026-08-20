// hooks/useBands.ts
"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BandsService } from "@/services/bands.service";
import type {
  CreateBandDto,
  UpdateBandDto,
  AddBandMemberDto,
  AssignBandExecutiveDto,
} from "@/types/bands-api.types";
import { queryKeys } from "@/lib/query-keys";

export interface BandFilters {
  search: string;
  status: "all" | "active" | "archived";
  bandType: "all" | "male" | "female" | "mixed";
}

export function useBands() {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<BandFilters>({
    search: "",
    status: "all",
    bandType: "all",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const apiParams = useMemo(
    () => ({
      search: filters.search || undefined,
    }),
    [filters.search],
  );

  const { data: bands, isLoading, error } = useQuery({
    queryKey: queryKeys.bands.list(apiParams),
    queryFn: () => BandsService.getBands(apiParams),
  });

  const filteredBands = useMemo(() => {
    if (!bands) return [];
    return bands.filter((b) => {
      if (filters.status !== "all" && b.status !== filters.status) return false;
      if (filters.bandType !== "all" && b.bandType !== filters.bandType)
        return false;
      return true;
    });
  }, [bands, filters.status, filters.bandType]);

  const stats = useMemo(() => {
    if (!bands) return { totalBands: 0, activeBands: 0, totalMembers: 0, overgrown: 0 };
    return {
      totalBands: bands.length,
      activeBands: bands.filter((b) => b.status === "active").length,
      totalMembers: bands.reduce((s, b) => s + (b.totalMembers || 0), 0),
      overgrown: bands.reduce((s, b) => s + (b.overgrownMembers || 0), 0),
    };
  }, [bands]);

  const totalItems = filteredBands.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pageItems = useMemo(
    () => filteredBands.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredBands, currentPage, pageSize],
  );

  const createMutation = useMutation({
    mutationFn: (payload: CreateBandDto) => BandsService.createBand(payload),
    onSuccess: () => {
      toast.success("Band created");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create band"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBandDto }) =>
      BandsService.updateBand(id, payload),
    onSuccess: () => {
      toast.success("Band updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update band"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => BandsService.deleteBand(id),
    onSuccess: () => {
      toast.success("Band deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete band"),
  });

  const clearFilters = () => {
    setFilters({ search: "", status: "all", bandType: "all" });
    setCurrentPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.search) c++;
    if (filters.status !== "all") c++;
    if (filters.bandType !== "all") c++;
    return c;
  }, [filters]);

  return {
    bands: pageItems,
    allBands: bands ?? [],
    stats,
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
    createBand: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateBand: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteBand: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

export function useBandDetail(bandId: string) {
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: queryKeys.bands.detail(bandId),
    queryFn: () => BandsService.getBandById(bandId),
    enabled: !!bandId,
  });

  const members = useQuery({
    queryKey: queryKeys.bands.members(bandId),
    queryFn: () => BandsService.getBandMembers(bandId),
    enabled: !!bandId,
  });

  const leadership = useQuery({
    queryKey: queryKeys.bands.leadership(bandId),
    queryFn: () => BandsService.getBandLeadership(bandId),
    enabled: !!bandId,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateBandDto) => BandsService.updateBand(bandId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.bands.detail(bandId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.all() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => BandsService.deleteBand(bandId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.bands.detail(bandId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.all() });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (payload: AddBandMemberDto) =>
      BandsService.addMember(bandId, payload),
    onSuccess: () => {
      toast.success("Member added");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.members(bandId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.detail(bandId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add member"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => BandsService.removeMember(bandId, memberId),
    onSuccess: () => {
      toast.success("Member removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.members(bandId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.detail(bandId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to remove member"),
  });

  const assignExecutiveMutation = useMutation({
    mutationFn: (payload: AssignBandExecutiveDto) =>
      BandsService.assignExecutive(bandId, payload),
    onSuccess: () => {
      toast.success("Executive assigned");
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.leadership(bandId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.bands.detail(bandId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to assign executive"),
  });

  return {
    ...detail,
    members,
    leadership,
    updateBand: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteBand: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,
    removeMember: removeMemberMutation.mutateAsync,
    isRemovingMember: removeMemberMutation.isPending,
    assignExecutive: assignExecutiveMutation.mutateAsync,
    isAssigningExecutive: assignExecutiveMutation.isPending,
  };
}
