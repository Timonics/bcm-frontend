/**
 * CommitteesSkeleton.tsx
 *
 * Skeleton loader for the committees table rows.
 * Shown while data is being fetched.
 * Table headers remain visible — only rows shimmer.
 * Mimics the actual row structure for smooth transition.
 * Matches the Members module skeleton pattern exactly.
 */

import styles from "@/styles/committees.module.css";

/** Number of skeleton rows to show during loading */
const SKELETON_ROW_COUNT = 5;

export default function CommitteesSkeleton() {
  return (
    <>
      {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
        <tr key={index} className={styles.skeletonRow}>
          {/* Project Name cell skeleton — icon + name + description + dates */}
          <td className={styles.skeletonCell} colSpan={6}>
            <div className="space-y-3">
              <div className="grid grid-cols-[minmax(0,2fr)_200px_120px_180px_200px_120px] gap-4">
                {/* Project Name skeleton */}
                <div className="flex items-center gap-3">
                  <div className={`${styles.shimmer} w-10 h-10 rounded-lg`} />
                  <div className="min-w-0 flex-1">
                    <div className={`${styles.shimmer} ${styles.shimmerMd} mb-1`} />
                    <div className={`${styles.shimmer} ${styles.shimmerSm} mb-1`} />
                    <div className="flex items-center gap-2 mt-1">
                      <div className={`${styles.shimmer} w-3 h-3 rounded-full`} />
                      <div className={`${styles.shimmer} w-20 h-3`} />
                      <div className={`${styles.shimmer} w-3 h-3 rounded-full`} />
                      <div className={`${styles.shimmer} w-20 h-3`} />
                    </div>
                  </div>
                </div>

                {/* Project Type skeleton */}
                <div className="flex items-start pt-2">
                  <div className={`${styles.shimmer} w-24 h-6 rounded-full`} />
                </div>

                {/* Year skeleton */}
                <div className="flex items-start gap-2 pt-2">
                  <div className={`${styles.shimmer} w-4 h-4 rounded`} />
                  <div className={`${styles.shimmer} w-12 h-4`} />
                </div>

                {/* Committee Size skeleton */}
                <div className="flex items-start gap-2 pt-2">
                  <div className={`${styles.shimmer} w-8 h-8 rounded-lg`} />
                  <div>
                    <div className={`${styles.shimmer} w-8 h-4`} />
                    <div className={`${styles.shimmer} w-12 h-3 mt-1`} />
                  </div>
                </div>

                {/* Status skeleton */}
                <div className="space-y-2 pt-2">
                  <div className={`${styles.shimmer} w-20 h-6 rounded-full`} />
                  <div className="flex items-center gap-2">
                    <div className={`${styles.shimmer} flex-1 h-1.5 rounded-full`} />
                    <div className={`${styles.shimmer} w-8 h-3`} />
                  </div>
                </div>

                {/* Actions skeleton */}
                <div className="flex items-start justify-end pt-2">
                  <div className={`${styles.shimmer} w-8 h-8 rounded-lg`} />
                </div>
              </div>
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}