"use client";

/**
 * CommitteesPagination.tsx
 *
 * Pagination controls for the committees table.
 * Shows: "Showing X-Y of Z projects" + page buttons.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationState } from "@/types/members.types";
import styles from "@/styles/committees.module.css";

interface CommitteesPaginationProps {
  pagination: PaginationState;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [];

  if (current <= 4) {
    pages.push(1, 2, 3, 4, 5, "...", total);
  } else if (current >= total - 3) {
    pages.push(1, "...", total - 4, total - 3, total - 2, total - 1, total);
  } else {
    pages.push(1, "...", current - 1, current, current + 1, "...", total);
  }

  return pages;
}

export default function CommitteesPagination({
  pagination,
  onPageChange,
  isLoading,
}: CommitteesPaginationProps) {
  const { currentPage, pageSize, totalItems } = pagination;
  const totalPages = Math.ceil(totalItems / pageSize);

  const firstItem = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  if (totalPages <= 1) return null;

  return (
    <div className={styles.pagination}>
      <p className={styles.paginationInfo}>
        Showing{" "}
        <span className={styles.paginationInfoBold}>
          {firstItem}-{lastItem}
        </span>{" "}
        of{" "}
        <span className={styles.paginationInfoBold}>
          {totalItems.toLocaleString()}
        </span>{" "}
        projects
      </p>

      <div className={styles.pageButtons}>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
          className={styles.pageBtn}
          aria-label="Previous page"
        >
          <ChevronLeft width={16} height={16} />
          Previous
        </button>

        {pageNumbers.map((page, index) =>
          page === "..." ? (
            <span key={`ellipsis-${index}`} className={styles.pageEllipsis}>
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page as number)}
              disabled={isLoading}
              className={`${styles.pageBtn} ${
                currentPage === page ? styles.pageBtnActive : ""
              }`}
              aria-label={`Go to page ${page}`}
              aria-current={currentPage === page ? "page" : undefined}
            >
              {page}
            </button>
          ),
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || isLoading}
          className={styles.pageBtn}
          aria-label="Next page"
        >
          Next
          <ChevronRight width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
