/**
 * ReportsSkeleton.tsx
 *
 * Skeleton loader for the Reports page.
 * Shown while data is being fetched.
 * Mirrors the actual page structure with shimmer blocks.
 * Matches the pattern from Members and Committees modules.
 */

import styles from "@/styles/reports.module.css";

export default function ReportsSkeleton() {
  return (
    <div className={styles.pageWrapper}>
      {/* Header Skeleton */}
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <div className={`${styles.shimmer} w-14 h-14 rounded-xl`} />
          <div>
            <div className={`${styles.shimmer} w-32 h-8 mb-2`} />
            <div className={`${styles.shimmer} w-48 h-4`} />
          </div>
        </div>
        <div className={styles.headerActions}>
          <div className={`${styles.shimmer} w-32 h-10 rounded-lg`} />
          <div className={`${styles.shimmer} w-40 h-10 rounded-lg`} />
        </div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className={styles.statsGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.statCard}>
            <div className={styles.statInfo}>
              <div className={`${styles.shimmer} w-24 h-4 mb-2`} />
              <div className={`${styles.shimmer} w-16 h-8 mb-2`} />
              <div className={`${styles.shimmer} w-32 h-3`} />
            </div>
            <div className={`${styles.shimmer} w-12 h-12 rounded-xl`} />
          </div>
        ))}
      </div>

      {/* Quick Stats Card Skeleton */}
      <div className={styles.quickStatsCard}>
        <div className={styles.quickStatsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.quickStatItem}>
              <div className={`${styles.shimmer} w-10 h-10 rounded-lg`} />
              <div>
                <div className={`${styles.shimmer} w-28 h-3 mb-1`} />
                <div className={`${styles.shimmer} w-20 h-4`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section Header Skeleton */}
      <div>
        <div className={styles.sectionHeader}>
          <div className={`${styles.shimmer} w-48 h-7 mb-2`} />
          <div className={`${styles.shimmer} w-64 h-4`} />
        </div>

        {/* Categories Grid Skeleton */}
        <div className={styles.categoriesGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.categoryCard}>
              <div className={styles.categoryHeader}>
                <div className={styles.categoryHeaderTop}>
                  <div className={`${styles.shimmer} w-12 h-12 rounded-xl`} />
                  <div className={`${styles.shimmer} w-16 h-6 rounded-full`} />
                </div>
                <div className={`${styles.shimmer} w-40 h-6 mb-2`} />
                <div className={`${styles.shimmer} w-full h-4 mb-1`} />
                <div className={`${styles.shimmer} w-3/4 h-4`} />
              </div>
              <div className={styles.categoryFooter}>
                <div className={`${styles.shimmer} w-full h-10 rounded-lg`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Reports Section Skeleton */}
      <div>
        <div className={styles.sectionHeader}>
          <div className={`${styles.shimmer} w-56 h-7 mb-2`} />
          <div className={`${styles.shimmer} w-80 h-4`} />
        </div>

        <div className={styles.quickReportsGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.quickReportCard}>
              <div className={styles.quickReportHeader}>
                <div className={`${styles.shimmer} w-10 h-10 rounded-lg`} />
                <div className={`${styles.shimmer} w-16 h-5 rounded-full`} />
              </div>
              <div className={`${styles.shimmer} w-40 h-5 mb-2`} />
              <div className={`${styles.shimmer} w-full h-3 mb-1`} />
              <div className={`${styles.shimmer} w-2/3 h-3 mb-3`} />
              <div className={styles.quickReportActions}>
                <div className={`${styles.shimmer} flex-1 h-8 rounded-lg`} />
                <div className={`${styles.shimmer} w-8 h-8 rounded-lg`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Types Section Skeleton */}
      <div>
        <div className={styles.sectionHeader}>
          <div className={`${styles.shimmer} w-56 h-7 mb-2`} />
          <div className={`${styles.shimmer} w-80 h-4`} />
        </div>

        <div className={styles.reportTypesGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.reportTypeCard}>
              <div className={`${styles.shimmer} w-10 h-10 rounded-lg`} />
              <div className={styles.reportTypeContent}>
                <div className={`${styles.shimmer} w-32 h-5 mb-2`} />
                <div className={`${styles.shimmer} w-full h-3 mb-1`} />
                <div className={`${styles.shimmer} w-2/3 h-3 mb-2`} />
                <div className={`${styles.shimmer} w-20 h-5 rounded-full`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}