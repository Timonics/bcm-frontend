/**
 * member.service.ts
 *
 * API service layer for the Members module.
 * All methods return raw data — React Query handles
 * caching, loading states, and error states.
 *
 * The api instance from @/lib/api sends cookies
 * automatically via withCredentials: true.
 *
 * TODO: Replace mock implementations with real
 * API calls when backend is ready.
 * Base URL is read from NEXT_PUBLIC_API_URL in .env.local
 */

import { MOCK_MEMBERS, getMockStats } from "@/data/members.mock";
import type {
  Member,
  MemberFilters,
  MembersApiResponse,
} from "@/types/members.types";

/**
 * applyFilters
 * Client-side filter logic used by mock service.
 * Real API will handle filtering server-side.
 * Remove this when connecting real backend.
 */
function applyFilters(members: Member[], filters: MemberFilters): Member[] {
  return members.filter((member) => {

    /** Search — matches name or member ID */
    if (filters.search) {
      const query = filters.search.toLowerCase();
      const matchesName = member.name.toLowerCase().includes(query);
      const matchesId = member.id.toLowerCase().includes(query);
      if (!matchesName && !matchesId) return false;
    }

    /** Gender */
    if (filters.gender && member.gender !== filters.gender) return false;

    /** Band */
    if (filters.band && member.band !== filters.band) return false;

    /** Unit */
    if (filters.unit && !member.units.includes(filters.unit)) return false;

    /** Class */
    if (
      filters.memberClass &&
      member.memberClass !== filters.memberClass
    ) return false;

    /** Status */
    if (
      filters.status &&
      !member.statuses.includes(filters.status)
    ) return false;

    return true;
  });
}

export class MemberService {

  /**
   * getMembers
   * Returns a paginated filtered list of members.
   *
   * MOCK: Filters and slices MOCK_MEMBERS in memory.
   * Simulates 1.5s network delay so skeleton loader shows.
   *
   * TODO: Replace with real API call:
   * const response = await api.get<MembersApiResponse>(
   *   "/members",
   *   { params: { page, pageSize, ...filters } }
   * );
   * return response.data;
   */
  static async getMembers(
    filters: MemberFilters,
    page: number,
    pageSize: number
  ): Promise<MembersApiResponse> {

    /** Simulate network latency */
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const filtered = applyFilters(MOCK_MEMBERS, filters);
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return {
      data,
      total: filtered.length,
      page,
      pageSize,
    };
  }

  /**
   * getMemberStats
   * Returns the 4 summary stat counts.
   *
   * TODO: Replace with:
   * const response = await api.get("/members/stats");
   * return response.data;
   */
  static async getMemberStats() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return getMockStats();
  }
}