"use client";

import { useQuery } from "@tanstack/react-query";
import { DashboardService } from "@/services/dashboard.service";

export const dashboardKeys = {
  overview: ["dashboard", "overview"] as const,
  activeMembers: ["dashboard", "activeMembers"] as const,
  recentActivity: ["dashboard", "recentActivity"] as const,
};

export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => DashboardService.getOverview(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useActiveMembers() {
  return useQuery({
    queryKey: dashboardKeys.activeMembers,
    queryFn: () => DashboardService.getActiveMembers(),
    staleTime: 2 * 60 * 1000,
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: dashboardKeys.recentActivity,
    queryFn: () => DashboardService.getRecentActivity(),
    staleTime: 3 * 60 * 1000,
  });
}