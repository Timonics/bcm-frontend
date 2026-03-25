"use client";

/**
 * members/page.tsx — Members Dashboard Page
 *
 * Assembles all members components into the full page.
 * Manages data via useMembers hook.
 * Renders:
 * 1. MembersHeader    — title + action buttons
 * 2. MembersFilter    — search + dropdowns + pills
 * 3. MembersStats     — 4 stat cards
 * 4. Table card:
 *    - MembersTable   — desktop table (hidden on mobile)
 *    - MobileCards    — mobile card list (hidden on desktop)
 *    - MembersPagination — pagination controls
 */

import MembersHeader from "@/components/dashboard/members/MembersHeader";
import MembersFilter from "@/components/dashboard/members/MembersFilters";
import MembersStats from "@/components/dashboard/members/MembersStats";
import MembersTable from "@/components/dashboard/members/MembersTable";
import MembersMobileCard from "@/components/dashboard/members/MembersMobileCard";
import MembersPagination from "@/components/dashboard/members/MembersPagination";
import { useMembers } from "@/hooks/useMembers";
import styles from "@/styles/members.module.css";

export default function MembersPage() {
  /**
   * useMembers hook
   * Provides all data, filter state, and pagination.
   * Loading state triggers skeleton rows.
   */
  const {
    members,
    filters,
    pagination,
    isLoading,
    stats,
    setFilters,
    clearFilters,
    setPage,
    activeFilterCount,
  } = useMembers();

  return (
    <div className={styles.pageWrapper}>
      {/**
       * PAGE HEADER
       * "Membership List" + Import CSV + Add Member
       */}
      <MembersHeader />

      {/**
       * FILTER CARD
       * Search + dropdowns + active filter pills
       */}
      <MembersFilter
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={clearFilters}
        activeFilterCount={activeFilterCount}
      />

      {/**
       * STATS ROW
       * Total / Active / Overgrown / Suspended
       */}
      <MembersStats
        total={stats.total}
        active={stats.active}
        overgrown={stats.overgrown}
        suspended={stats.suspended}
      />

      {/**
       * TABLE CARD
       * Desktop table + mobile cards + pagination
       * all wrapped in one white card.
       */}
      <div className={styles.tableCard}>
        {/**
         * DESKTOP TABLE
         * Shows skeleton during loading.
         * Hidden below 640px via CSS.
         */}
        <MembersTable members={members} isLoading={isLoading} />

        {isLoading ? (
          /**
           * MOBILE SKELETON
           * Shows shimmer cards while data is loading.
           * Mirrors the mobile card structure.
           * Only visible below 640px via CSS.
           */
          <div className={styles.mobileCards}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className={styles.memberCard}>
                {/** Top row skeleton — avatar + name lines + action dots */}
                <div className={styles.memberCardTop}>
                  <div className={styles.memberCardIdentity}>
                    <div
                      className={`${styles.shimmer} ${styles.shimmerAvatar}`}
                    />
                    <div className={styles.shimmerNameLines}>
                      <div
                        className={`${styles.shimmer} ${styles.shimmerMd}`}
                      />
                      <div
                        className={`${styles.shimmer} ${styles.shimmerXs}`}
                      />
                    </div>
                  </div>
                  {/** Action buttons skeleton */}
                  <div style={{ display: "flex", gap: 6 }}>
                    <div
                      className={`${styles.shimmer}`}
                      style={{ width: 28, height: 28, borderRadius: 8 }}
                    />
                    <div
                      className={`${styles.shimmer}`}
                      style={{ width: 28, height: 28, borderRadius: 8 }}
                    />
                    <div
                      className={`${styles.shimmer}`}
                      style={{ width: 28, height: 28, borderRadius: 8 }}
                    />
                  </div>
                </div>

                {/** Meta chips skeleton */}
                <div className={styles.memberCardMeta}>
                  <div
                    className={`${styles.shimmer}`}
                    style={{ width: 60, height: 22, borderRadius: 6 }}
                  />
                  <div
                    className={`${styles.shimmer}`}
                    style={{ width: 50, height: 22, borderRadius: 6 }}
                  />
                  <div
                    className={`${styles.shimmer}`}
                    style={{ width: 80, height: 22, borderRadius: 6 }}
                  />
                </div>

                {/** Status pills skeleton */}
                <div className={styles.statusPills}>
                  <div
                    className={`${styles.shimmer}`}
                    style={{ width: 70, height: 22, borderRadius: 999 }}
                  />
                  <div
                    className={`${styles.shimmer}`}
                    style={{ width: 55, height: 22, borderRadius: 999 }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /**
           * MOBILE CARDS
           * Real data — shown below 640px instead of table.
           */
          <div className={styles.mobileCards}>
            {members.map((member) => (
              <MembersMobileCard key={member.id} member={member} />
            ))}
          </div>
        )}

        {/**
         * PAGINATION
         * Showing X-Y of Z + page number buttons.
         * Works for both table and mobile card views.
         */}
        <MembersPagination
          pagination={pagination}
          onPageChange={setPage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}