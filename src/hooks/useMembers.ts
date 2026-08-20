// hooks/useMembers.ts
// Live data only — no mocks. Uses the central query keys.

"use client";

import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MemberService } from "@/services/members.service";
import type { ApiMember } from "@/types/member-api.types";
import type {
  Member,
  MemberFilters,
  MemberStatus,
  PaginationState,
} from "@/types/members.types";
import { calculateAge } from "@/lib/utils";
import { queryKeys } from "@/lib/query-keys";

// ─── Mapping: ApiMember → UI Member ──────────────────────────────────────────
const mapApiMemberToUIMember = (apiMember: ApiMember): Member => {
  const fullName = [apiMember.firstName, apiMember.middleName, apiMember.surname]
    .filter(Boolean)
    .join(" ");

  const initials = (apiMember.firstName?.[0] ?? "") + (apiMember.surname?.[0] ?? "");
  const upperInitials = initials.toUpperCase();

  // Avatar color from a stable hash of the id
  const hash = (apiMember.id || "")
    .split("")
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);
  const avatarColor = `hsl(${hash % 360}, 70%, 55%)`;

  const bandName = apiMember.band?.name ?? "";

  const unitNames = (apiMember.units ?? []).map((u) => u.name);

  // Build statuses from suspensionStatus
  const statuses: MemberStatus[] = [];
  if (apiMember.suspensionStatus === "active") statuses.push("Active");
  if (apiMember.suspensionStatus === "suspended") statuses.push("Suspended");
  if (apiMember.suspensionStatus === "overgrown") statuses.push("Overgrown Band");

  let flag: Member["flag"] = "none";
  if (apiMember.suspensionStatus === "suspended") flag = "suspended";

  return {
    id: apiMember.id,
    memberCode: apiMember.memberCode ?? apiMember.id,
    name: fullName,
    gender: (apiMember.gender === "Female" ? "Female" : "Male") as Member["gender"],
    age: apiMember.age ?? calculateAge(apiMember.dob),
    band: bandName,
    units: unitNames,
    statuses,
    memberClass: "Foundation",
    flag,
    initials: upperInitials,
    avatarColor,
  };
};

// ─── Helpers ────────────────────────────────────────────────────────────────
const filtersToApiParams = (
  filters: MemberFilters,
  page: number,
  pageSize: number,
) => ({
  search: filters.search || undefined,
  gender:
    filters.gender === "Male"
      ? ("male" as const)
      : filters.gender === "Female"
        ? ("female" as const)
        : undefined,
  bandId: filters.bandId || undefined,
  unitId: filters.unitId || undefined,
  classBatchId: filters.classBatchId || undefined,
  status:
    filters.status === "Active"
      ? ("active" as const)
      : filters.status === "Suspended"
        ? ("suspended" as const)
        : filters.status === "Overgrown Band"
          ? ("overgrown" as const)
          : undefined,
  limit: pageSize,
  page,
});

// ─── Hook ───────────────────────────────────────────────────────────────────
export function useMembers(filters: MemberFilters) {
  const queryClient = useQueryClient();

  const apiParams = useMemo(
    () => filtersToApiParams(filters, 1, 200), // backend returns plain array, page through client-side
    [filters],
  );

  // List query (fetched once with current filters — pagination handled client-side)
  const {
    data: membersData,
    isLoading: membersLoading,
    isFetching,
    error: membersError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.members.list(apiParams as Record<string, unknown>),
    queryFn: () => MemberService.getMembers(apiParams),
  });

  // Stats query
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: queryKeys.members.overview(),
    queryFn: () => MemberService.getStats(),
  });

  // Map to UI shape
  const members: Member[] = useMemo(() => {
    if (!membersData) return [];
    return membersData.map(mapApiMemberToUIMember);
  }, [membersData]);

  const totalItems = members.length;

  const stats = {
    total: statsData?.totalMembers ?? 0,
    active: statsData?.active ?? 0,
    overgrown: statsData?.overgrown ?? 0,
    suspended: statsData?.suspended ?? 0,
  };

  const isLoading = !membersData && (membersLoading || isFetching);
  const isError = !!membersError && !membersData;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
  };

  return {
    members,
    stats,
    isLoading,
    statsLoading,
    isError,
    refresh,
    refetch,
  };
}

/**
 * Hook for the delete-mutation. Components that want to delete a member
 * (like the table action or the profile page) import this and call
 * `deleteMember.mutate(id)`.
 */
export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => MemberService.deleteMember(id),
    onSuccess: () => {
      toast.success("Member deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete member"),
  });
}

/**
 * Hook for the CSV import — picks a file, posts base64 to the backend,
 * and reports how many rows succeeded/failed.
 */
export function useImportMembers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const reader = new FileReader();
      const dataUrl: string = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      // dataUrl is `data:<mime>;base64,<base64>` — strip the prefix
      const base64 = dataUrl.split(",")[1] ?? "";
      return MemberService.importMembers(base64, file.name);
    },
    onSuccess: (res) => {
      toast.success(
        `Imported ${res.success} member${res.success === 1 ? "" : "s"}` +
          (res.failed ? ` (${res.failed} failed)` : ""),
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
    },
    onError: (e: any) => toast.error(e?.message || "Import failed"),
  });
}

/**
 * Hook for CSV export — returns a `triggerExport()` that downloads the
 * CSV blob from the backend.
 */
export function useExportMembers() {
  const queryClient = useQueryClient();
  const triggerExport = async (filters: MemberFilters) => {
    try {
      const blob = await MemberService.exportMembers(
        filtersToApiParams(filters, 1, 10000),
      );
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `members_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Export started");
      // Mark query as refreshed on the server (we already invalidate list later via filters change)
      queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
    } catch (e: any) {
      toast.error(e?.message || "Export failed");
    }
  };
  return { triggerExport };
}

export { mapApiMemberToUIMember };
export type { PaginationState };
