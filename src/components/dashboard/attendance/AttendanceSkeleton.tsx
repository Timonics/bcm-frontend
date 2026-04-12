/**
 * AttendanceSkeleton.tsx
 *
 * Skeleton loader for the attendance table rows.
 * Shown while data is being fetched.
 * Table headers remain visible — only rows shimmer.
 * Each cell has proper width to prevent table collapse.
 */

import styles from "@/styles/attendance.module.css";

/** Number of skeleton rows to show during loading */
const SKELETON_ROW_COUNT = 5;

export default function AttendanceSkeleton() {
  return (
    <>
      {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
        <tr key={index} className={styles.skeletonRow}>
          {/* Date Cell - fixed width content */}
          <td className={styles.skeletonCell}>
            <div className={styles.shimmerDateCell}>
              <div className={`${styles.shimmer} ${styles.shimmerIcon}`} />
              <div className={styles.shimmerDateText}>
                <div className={`${styles.shimmer} ${styles.shimmerMd} mb-1`} />
                <div className={`${styles.shimmer} ${styles.shimmerXs}`} />
              </div>
            </div>
          </td>

          {/* Event Cell */}
          <td className={styles.skeletonCell}>
            <div className={styles.shimmerEventCell}>
              <div className={`${styles.shimmer} ${styles.shimmerMd} mb-1`} />
              <div className={`${styles.shimmer} ${styles.shimmerSm}`} />
            </div>
          </td>

          {/* Location Cell */}
          <td className={styles.skeletonCell}>
            <div className={styles.shimmerLocationCell}>
              <div className={`${styles.shimmer} ${styles.shimmerIcon}`} />
              <div className={`${styles.shimmer} ${styles.shimmerSm}`} />
            </div>
          </td>

          {/* Total Attendance */}
          <td className={`${styles.skeletonCell} ${styles.tdCenter}`}>
            <div className={`${styles.shimmer} ${styles.shimmerNumber} ${styles.mxAuto}`} />
          </td>

          {/* Adults */}
          <td className={`${styles.skeletonCell} ${styles.tdCenter}`}>
            <div className={`${styles.shimmer} ${styles.shimmerNumberSm} ${styles.mxAuto}`} />
          </td>

          {/* Youth */}
          <td className={`${styles.skeletonCell} ${styles.tdCenter}`}>
            <div className={`${styles.shimmer} ${styles.shimmerNumberSm} ${styles.mxAuto}`} />
          </td>

          {/* Children */}
          <td className={`${styles.skeletonCell} ${styles.tdCenter}`}>
            <div className={`${styles.shimmer} ${styles.shimmerNumberSm} ${styles.mxAuto}`} />
          </td>

          {/* First Timers */}
          <td className={`${styles.skeletonCell} ${styles.tdCenter}`}>
            <div className={`${styles.shimmer} ${styles.shimmerNumber} ${styles.mxAuto}`} />
          </td>

          {/* Status */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerStatus} ${styles.mxAuto}`} />
          </td>

          {/* Actions */}
          <td className={styles.skeletonCell}>
            <div className={styles.shimmerActions}>
              <div className={`${styles.shimmer} ${styles.shimmerActionBtn}`} />
              <div className={`${styles.shimmer} ${styles.shimmerActionBtn}`} />
              <div className={`${styles.shimmer} ${styles.shimmerActionBtn}`} />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}