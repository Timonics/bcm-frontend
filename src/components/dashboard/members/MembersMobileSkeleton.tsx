/**
 * MembersMobileSkeleton.tsx
 *
 * Skeleton loader for the mobile card view.
 * Shown while data is being fetched on mobile screens.
 * Mirrors the MembersMobileCard structure with shimmer blocks.
 * Only visible below 640px via CSS (mobileCards class).
 */

import styles from "@/styles/members.module.css";

/** Number of skeleton cards to show during loading */
const SKELETON_CARD_COUNT = 10;

export default function MembersMobileSkeleton() {
  return (
    <div className={styles.mobileCards}>
      {Array.from({ length: SKELETON_CARD_COUNT }).map((_, i) => (
          <div key={i} className={styles.memberCard}>
              
          {/**
           * TOP ROW SKELETON
           * Avatar circle + name lines on left.
           * Three action button boxes on right.
           */}

              
          <div className={styles.memberCardTop}>
            {/** Avatar + name block */}
            <div className={styles.memberCardIdentity}>
              {/** Avatar circle shimmer */}
              <div className={`${styles.shimmer} ${styles.shimmerAvatar}`} />
              {/** Name + ID lines */}
              <div className={styles.shimmerNameLines}>
                <div className={`${styles.shimmer} ${styles.shimmerMd}`} />
                <div className={`${styles.shimmer} ${styles.shimmerXs}`} />
              </div>
            </div>

            {/** Action button shimmers */}
            <div className={styles.memberCardActions}>
              <div
                className={styles.shimmer}
                style={{ width: 28, height: 28, borderRadius: 8 }}
              />
              <div
                className={styles.shimmer}
                style={{ width: 28, height: 28, borderRadius: 8 }}
              />
              <div
                className={styles.shimmer}
                style={{ width: 28, height: 28, borderRadius: 8 }}
              />
            </div>
          </div>

          {/**
           * META CHIPS SKELETON
           * Gender, age, band, unit chip shimmers.
           */}
          <div className={styles.memberCardMeta}>
            <div
              className={styles.shimmer}
              style={{ width: 60, height: 22, borderRadius: 6 }}
            />
            <div
              className={styles.shimmer}
              style={{ width: 50, height: 22, borderRadius: 6 }}
            />
            <div
              className={styles.shimmer}
              style={{ width: 80, height: 22, borderRadius: 6 }}
            />
          </div>

          {/**
           * STATUS PILLS SKELETON
           * Two pill-shaped shimmers for status tags.
           */}
          <div className={styles.statusPills}>
            <div
              className={styles.shimmer}
              style={{ width: 70, height: 22, borderRadius: 999 }}
            />
            <div
              className={styles.shimmer}
              style={{ width: 55, height: 22, borderRadius: 999 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
