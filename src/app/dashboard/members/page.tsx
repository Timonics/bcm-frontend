"use client";

/**
 * members/page.tsx — Members Dashboard Page
 *
 * Owns the filter state and pagination. Passes sliced data to the
 * table and mobile card. Triggers invalidation on filter change so
 * the table reloads from the backend.
 *
 * The wrapper card groups the table / mobile list / pagination together.
 */

import { useMemo, useState } from "react";
import MembersHeader from "@/components/dashboard/members/MembersHeader";
import MembersFilters from "@/components/dashboard/members/MembersFilters";
import MembersStats from "@/components/dashboard/members/MembersStats";
import MembersTable from "@/components/dashboard/members/MembersTable";
import MembersMobileCard from "@/components/dashboard/members/MembersMobileCard";
import MembersPagination from "@/components/dashboard/members/MembersPagination";
import MembersMobileSkeleton from "@/components/dashboard/members/MembersMobileSkeleton";
import { useMembers } from "@/hooks/useMembers";
import type { MemberFilters } from "@/types/members.types";
import styles from "@/styles/members.module.css";

const PAGE_SIZE = 10;

const EMPTY_FILTERS: MemberFilters = {
  search: "",
  gender: "",
  bandId: "",
  unitId: "",
  classBatchId: "",
  status: "",
};

export default function MembersPage() {
  const [filters, setFilters] = useState<MemberFilters>(EMPTY_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);

  const { members, stats, isLoading, isError } = useMembers(filters);

  // Client-side slice for paging
  const totalItems = members.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const pageMembers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return members.slice(start, start + PAGE_SIZE);
  }, [members, currentPage]);

  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setCurrentPage(1);
  };

  const handleFilterChange = (next: MemberFilters) => {
    setFilters(next);
    setCurrentPage(1);
  };

  return (
    <div className={styles.pageWrapper}>
      <MembersHeader />

      <MembersFilters
        filters={filters}
        onFiltersChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      <MembersStats
        total={stats.total}
        active={stats.active}
        overgrown={stats.overgrown}
        suspended={stats.suspended}
      />

      <div className={styles.tableCard}>
        <MembersTable
          members={pageMembers}
          isLoading={isLoading}
          isError={isError}
        />

        {isLoading ? (
          <MembersMobileSkeleton />
        ) : (
          <div className={styles.mobileCards}>
            {pageMembers.map((member) => (
              <MembersMobileCard key={member.id} member={member} />
            ))}
          </div>
        )}

        <MembersPagination
          pagination={{
            currentPage,
            pageSize: PAGE_SIZE,
            totalItems,
          }}
          onPageChange={setCurrentPage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
