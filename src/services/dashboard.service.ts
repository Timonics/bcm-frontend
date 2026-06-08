import { api } from "@/lib/api";
import type { DashboardOverview, ActiveMembersCount, RecentActivityItem } from "@/types/dashboard.types";

export class DashboardService {
  private static BASE_URL = "/dashboard";

  static async getOverview(): Promise<DashboardOverview> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) throw new Error(response.message || "Failed to fetch dashboard overview");
    return response.data;
  }

  static async getActiveMembers(): Promise<ActiveMembersCount> {
    const response = await api.get(`${this.BASE_URL}/active-members`);
    if (!response.success) throw new Error(response.message || "Failed to fetch active members");
    return response.data;
  }

  static async getRecentActivity(): Promise<RecentActivityItem[]> {
    const response = await api.get(`${this.BASE_URL}/recent-activity`);
    if (!response.success) throw new Error(response.message || "Failed to fetch recent activity");
    return response.data;
  }
}