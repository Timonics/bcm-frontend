"use client";

import { useQuery } from "@tanstack/react-query";
import { DashboardService } from "@/services/dashboard.service";
import type {
  DashboardOverview,
  ActiveMembersCount,
  RecentActivityItem,
} from "@/types/dashboard.types";
import { queryKeys } from "@/lib/query-keys";

export function useDashboardOverview() {
  return useQuery({
    queryKey: queryKeys.dashboard.overview(),
    queryFn: () => DashboardService.getOverview(),
    staleTime: 5 * 60_000,
  });
}

export function useActiveMembers() {
  return useQuery({
    queryKey: queryKeys.dashboard.activeMembers(),
    queryFn: () => DashboardService.getActiveMembers(),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: queryKeys.dashboard.recentActivity(),
    queryFn: () => DashboardService.getRecentActivity(),
    staleTime: 3 * 60_000,
  });
}

// Re-exports for backwards compatibility
export type { DashboardOverview, ActiveMembersCount, RecentActivityItem };
