"use client";

/**
 * MembersPagination.tsx
 *
 * Pagination controls for the members table.
 * Shows: "Showing X-Y of Z members" + page buttons.
 * Page buttons: Previous, numbered pages, ellipsis, Next.
 * Active page is highlighted in blue.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationState } from "@/types/members.types";
import styles from "@/styles/members.module.css";

interface MembersPaginationProps {
  pagination: PaginationState;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

/**
 * getPageNumbers
 * Generates the array of page numbers to display.
 * Shows: first, last, current, and nearby pages.
 * Adds ellipsis (...) for gaps.
 *
 * Example for 128 pages at page 5:
 * [1, 2, 3, 4, 5, 6, '...', 128]
 */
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

export default function MembersPagination({
  pagination,
  onPageChange,
  isLoading,
}: MembersPaginationProps) {
  const { currentPage, pageSize, totalItems } = pagination;
  const totalPages = Math.ceil(totalItems / pageSize);

  /** First and last item index on current page */
  const firstItem = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  if (totalPages <= 1) return null;

  return (
    <div className={styles.pagination}>

      {/**
       * PAGINATION INFO
       * "Showing 1-10 of 1,284 members"
       */}
      <p className={styles.paginationInfo}>
        Showing{" "}
        <span className={styles.paginationInfoBold}>
          {firstItem}-{lastItem}
        </span>{" "}
        of{" "}
        <span className={styles.paginationInfoBold}>
          {totalItems.toLocaleString()}
        </span>{" "}
        members
      </p>

      {/**
       * PAGE BUTTONS
       * Previous + numbered pages + ellipsis + Next
       */}
      <div className={styles.pageButtons}>

        {/** Previous button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
          className={styles.pageBtn}
          aria-label="Previous page"
        >
          <ChevronLeft width={16} height={16} />
          Previous
        </button>

        {/** Numbered page buttons */}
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
          )
        )}

        {/** Next button */}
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