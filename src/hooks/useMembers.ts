"use client";

/**
 * useMembers.ts
 *
 * Data hook for the Members page.
 * Uses React Query for all server state:
 * - Automatic loading/error states
 * - Caching and background refetching
 * - Stale-while-revalidate behavior
 *
 * This hook only manages UI state (filters, page)
 * locally. Everything else is React Query's job.
 *
 * When real API is connected, only MemberService
 * needs updating — this hook stays exactly the same.
 */

import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { MemberService } from "@/services/members.service";
import type { MemberFilters } from "@/types/members.types";

/** localStorage key for persisting filters across reloads */
const FILTERS_STORAGE_KEY = "bcm_members_filters";

/** Number of members per page */
const PAGE_SIZE = 10;

/** Default empty filter state — shows all members */
const DEFAULT_FILTERS: MemberFilters = {
  search: "",
  gender: "",
  band: "",
  unit: "",
  memberClass: "",
  status: "",
};

/**
 * getInitialFilters
 * Reads persisted filter state from localStorage.
 * Falls back to DEFAULT_FILTERS if nothing stored
 * or if JSON parse fails.
 */
function getInitialFilters(): MemberFilters {
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  try {
    const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (stored) return JSON.parse(stored) as MemberFilters;
  } catch {
    /** Ignore parse errors */
  }
  return DEFAULT_FILTERS;
}

/**
 * QUERY KEYS
 * Centralized query key factory for the members module.
 * React Query uses these to cache and invalidate queries.
 * Keep all member query keys here for easy management.
 */
export const memberKeys = {
  /** Base key for all member queries */
  all: ["members"] as const,

  /** Key for the paginated + filtered members list */
  list: (filters: MemberFilters, page: number) =>
    [...memberKeys.all, "list", filters, page] as const,

  /** Key for the summary stats */
  stats: () => [...memberKeys.all, "stats"] as const,
};

/**
 * useMembers
 * Main data hook for the Members page.
 *
 * Returns:
 * - members        — current page data
 * - pagination     — page metadata
 * - filters        — current active filters
 * - isLoading      — true while fetching (for skeleton)
 * - isFetching     — true on background refetch
 * - stats          — summary counts for stat cards
 * - setFilters     — update filters + persist to localStorage
 * - clearFilters   — reset all filters
 * - setPage        — navigate to a specific page
 * - activeFilterCount — number of active non-search filters
 */
export function useMembers() {
  /**
   * filters — local UI state.
   * Persisted to localStorage on every change so
   * filters survive page reload.
   */
  const [filters, setFiltersState] = useState<MemberFilters>(getInitialFilters);

  /**
   * currentPage — local UI state.
   * Resets to 1 whenever filters change.
   */
  const [currentPage, setCurrentPage] = useState(1);

  /**
   * membersQuery
   * Fetches the paginated filtered members list.
   *
   * React Query handles:
   * - isLoading (first fetch, no cached data)
   * - isFetching (any fetch including background)
   * - data caching keyed by [filters, page]
   * - automatic refetch on window focus
   *
   * staleTime: 30s — data stays fresh for 30 seconds
   * before React Query considers it stale and refetches.
   */
  const membersQuery = useQuery({
    queryKey: memberKeys.list(filters, currentPage),
    queryFn: () => MemberService.getMembers(filters, currentPage, PAGE_SIZE),
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });

  /**
   * statsQuery
   * Fetches the 4 summary stat counts.
   * Runs once on mount — rarely changes.
   * staleTime: 5 minutes
   */
  const statsQuery = useQuery({
    queryKey: memberKeys.stats(),
    queryFn: () => MemberService.getMemberStats(),
    staleTime: 5 * 60 * 1000,
  });

  /**
   * setFilters
   * Updates filter state, persists to localStorage,
   * and resets pagination back to page 1.
   */
  const setFilters = useCallback((newFilters: MemberFilters) => {
    setFiltersState(newFilters);
    setCurrentPage(1);
    try {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    } catch {
      /** Ignore storage write errors */
    }
  }, []);

  /**
   * clearFilters
   * Resets all filters to defaults, clears localStorage,
   * and resets to page 1.
   */
  const clearFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
    setCurrentPage(1);
    try {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    } catch {
      /** Ignore storage errors */
    }
  }, []);

  /**
   * setPage
   * Navigates to a specific page number.
   * Does not reset filters.
   */
  const setPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  /**
   * activeFilterCount
   * Counts non-empty, non-search filter fields.
   * Drives the badge number on the Filters button.
   */
  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) => key !== "search" && value !== "",
  ).length;

  /** Pagination metadata derived from query response */
  const pagination = {
    currentPage,
    pageSize: PAGE_SIZE,
    totalItems: membersQuery.data?.total ?? 0,
  };

  return {
    /** Current page of member data — empty array while loading */
    members: membersQuery.data?.data ?? [],

    /** Pagination metadata */
    pagination,

    /** Active filter state */
    filters,

    /**
     * isLoading — true only on the very first fetch
     * when there is no cached data yet.
     * This is what drives the skeleton loader.
     */
    isLoading: membersQuery.isLoading,

    /**
     * isFetching — true on any fetch including
     * background refetches with cached data showing.
     * Use this for subtle loading indicators.
     */
    isFetching: membersQuery.isFetching,

    /** Stats for the 4 summary cards */
    stats: statsQuery.data ?? {
      total: 0,
      active: 0,
      overgrown: 0,
      suspended: 0,
    },

    /** Filter actions */
    setFilters,
    clearFilters,
    setPage,
    activeFilterCount,
  };
}
