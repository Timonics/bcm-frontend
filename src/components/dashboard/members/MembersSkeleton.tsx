/**
 * MembersSkeleton.tsx
 *
 * Skeleton loader for the members table rows.
 * Shown for 1.5s while data is being fetched.
 * Table headers remain visible — only rows shimmer.
 * Mimics the actual row structure for smooth transition.
 */

import styles from "@/styles/members.module.css";

/** Number of skeleton rows to show during loading */
const SKELETON_ROW_COUNT = 10;

export default function MembersSkeleton() {
  return (
    <>
      {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
        <tr key={index} className={styles.skeletonRow}>

          {/** Name cell skeleton — avatar circle + two lines */}
          <td className={styles.skeletonCell}>
            <div className={styles.shimmerNameCell}>
              <div className={`${styles.shimmer} ${styles.shimmerAvatar}`} />
              <div className={styles.shimmerNameLines}>
                <div className={`${styles.shimmer} ${styles.shimmerMd}`} />
                <div className={`${styles.shimmer} ${styles.shimmerXs}`} />
              </div>
            </div>
          </td>

          {/** Gender skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerSm}`} />
          </td>

          {/** Age skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerXs}`} />
          </td>

          {/** Band skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerMd}`} />
          </td>

          {/** Units skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerSm}`} />
          </td>

          {/** Status skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerMd}`} />
          </td>

          {/** Flags skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerXs}`} />
          </td>

          {/** Actions skeleton */}
          <td className={styles.skeletonCell}>
            <div className={`${styles.shimmer} ${styles.shimmerSm}`} />
          </td>

        </tr>
      ))}
    </>
  );
}