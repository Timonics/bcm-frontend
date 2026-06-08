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
import MembersMobileSkeleton from "@/components/dashboard/members/MembersMobileSkeleton";
import { useMembers } from "@/hooks/useMembers";
import styles from "@/styles/members.module.css";

export default function MembersPage() {
  const {
    members,
    stats,
    clearFilters,
    activeFilterCount,
    isLoading,
    isError,
    filters,
    setFilters,
    pagination,
    setPage,
  } = useMembers();

  console.log("MembersPage render", { members, stats, filters, pagination });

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
        <MembersTable
          members={members}
          isLoading={isLoading}
          isError={isError}
        />

        {isLoading ? (
          /**
           * MOBILE SKELETON
           * Shows shimmer cards while data is loading.
           * Mirrors the mobile card structure.
           * Only visible below 640px via CSS.
           */
          <MembersMobileSkeleton />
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
