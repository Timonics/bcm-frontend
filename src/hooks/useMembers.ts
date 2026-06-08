// hooks/useMembers.ts
"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { MemberService } from "@/services/members.service";
import type { ApiMember, MembersQueryParams } from "@/types/member-api.types";
import type {
  Member,
  MemberFilters,
  PaginationState,
  Gender,
  Band,
  Unit,
  MemberClass,
  MemberStatus,
} from "@/types/members.types";
import { calculateAge } from "@/lib/utils";

// ---------- Helper: Transform API member -> UI Member ----------
// This mapping needs to be adjusted when you have real bandId/unitId mappings.
// For now, it uses placeholder mappings. Replace with your actual data.
const mapApiMemberToUIMember = (apiMember: ApiMember): Member => {
  // Placeholder band ID -> name mapping. Replace with real IDs from your backend.
  const bandMap: Record<string, Band> = {
    "band-choir-id": "Choir Band",
    "band-youth-id": "Youth Band",
    "band-children-id": "Children's Band",
    "band-men-id": "Men's Band",
    "band-women-id": "Women's Band",
  };
  const unitMap: Record<string, Unit> = {
    "unit-music-id": "Music Ministry",
    "unit-media-id": "Media Team",
    "unit-ushering-id": "Ushering",
    "unit-teaching-id": "Teaching",
    "unit-protocol-id": "Protocol",
    "unit-firstaid-id": "First Aid",
  };

  // Derive band name from bandId (or leave as empty string)
  const bandName = apiMember.bandId ? (bandMap[apiMember.bandId] || "Unknown Band") : "";

  // Map unitIds to unit names
  const unitNames = (apiMember.unitIds || []).map((id: string) => unitMap[id] || id);

  // Derive statuses from suspensionStatus and other flags
  const statuses: MemberStatus[] = [];
  if (apiMember.suspensionStatus === "active") statuses.push("Active");
  if (apiMember.suspensionStatus === "suspended") statuses.push("Suspended");
  // Add other statuses based on your business logic (e.g., Baptism, Pre Youth, ETS)
  // if (apiMember.enrollPreYouth) statuses.push("Pre Youth");

  // Derive flag
  let flag: "birthday" | "warning" | "suspended" | "none" = "none";
  if (apiMember.suspensionStatus === "suspended") flag = "suspended";
  // Add birthday check if needed

  // Avatar color and initials
  const fullName = `${apiMember.firstName} ${apiMember.surname}`;
  const initials = fullName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const avatarColor = `hsl(${parseInt(apiMember.id.slice(0, 8), 16) % 360}, 70%, 55%)`;

  return {
    id: apiMember.id,
    memberCode: apiMember.memberCode,
    name: fullName,
    gender: apiMember.gender === "male" ? "Male" : "Female",
    age: calculateAge(apiMember.dob),
    band: bandName as Band,
    units: unitNames as Unit[],
    statuses,
    memberClass: "Foundation", // TODO: derive from classBatchIds or separate endpoint
    flag,
    initials,
    avatarColor,
  };
};

// ---------- Helper: Convert UI filters to API query params ----------
const filtersToApiParams = (
  filters: MemberFilters,
  page: number,
  pageSize: number
): MembersQueryParams => {
  const params: MembersQueryParams = {
    search: filters.search || undefined,
    gender: filters.gender === "Male" ? "male" : filters.gender === "Female" ? "female" : undefined,
    // TODO: map band name -> bandId (requires fetching bands list)
    // bandId: bandNameToId[filters.band],
    // unitId: unitNameToId[filters.unit],
    // classBatchId: classNameToId[filters.memberClass],
    status: filters.status === "Active" ? "active" : filters.status === "Suspended" ? "suspended" : undefined,
    limit: pageSize,
    page,
  };
  return params;
};

export function useMembers() {
  // Local state for filters and pagination
  const [filters, setFilters] = useState<MemberFilters>({
    search: "",
    gender: "",
    band: "",
    unit: "",
    memberClass: "",
    status: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10; // or get from UI config

  // Compute API query params
  const apiParams = useMemo(
    () => filtersToApiParams(filters, currentPage, pageSize),
    [filters, currentPage, pageSize]
  );

  // Query for members list
  const {
    data: membersData,
    isLoading: membersLoading,
    isFetching,
    error: membersError,
  } = useQuery({
    queryKey: ["members", apiParams],
    queryFn: () => MemberService.getMembers(apiParams),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  console.log("Raw membersData:", membersData);

  // Query for stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["member-stats"],
    queryFn: () => MemberService.getStats(),
    staleTime: 10 * 60 * 1000,
  });

  // Transform members
  const members: Member[] = useMemo(() => {
    if (!membersData?.data) return [];
    return membersData.data.map(mapApiMemberToUIMember);
  }, [membersData]);

  // Compute total items and total pages
  const totalItems = membersData?.total ?? 0;
  const totalPages = Math.ceil(totalItems / pageSize);

  const pagination: PaginationState = {
    currentPage,
    pageSize,
    totalItems,
  };

  // Stats object
  const stats = {
    total: statsData?.totalMembers ?? 0,
    active: statsData?.active ?? 0,
    overgrown: statsData?.overgrown ?? 0,
    suspended: statsData?.suspended ?? 0,
  };

  // Helper: clear all filters
  const clearFilters = () => {
    setFilters({
      search: "",
      gender: "",
      band: "",
      unit: "",
      memberClass: "",
      status: "",
    });
    setCurrentPage(1); // reset to first page when filters change
  };

  // Count active filters (excluding search?)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.gender) count++;
    if (filters.band) count++;
    if (filters.unit) count++;
    if (filters.memberClass) count++;
    if (filters.status) count++;
    return count;
  }, [filters]);

  // isLoading: true only on first load, not on refetch
  const isLoading = !membersData && (membersLoading || isFetching);
  const isError = !!membersError && !membersData; // only show error if we have no data

  // Set page (also handle invalid page numbers)
  const setPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return {
    members,
    filters,
    pagination,
    isLoading,
    statsLoading,
    stats,
    setFilters,
    clearFilters,
    setPage,
    activeFilterCount,
    isError,
  };
}