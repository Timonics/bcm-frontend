"use client";

/**
 * WelcomeBanner.tsx
 *
 * Welcome card shown on the dashboard home.
 * Shows a greeting, description, and two quick
 * stat mini-boxes: Active Today and This Week.
 *
 * TODO: Replace activeToday and thisWeek values
 * with real data from GET /api/dashboard/activity-summary
 */

import styles from "@/styles/dashboardHome.module.css";

/**
 * BANNER_DATA
 * Mock values for the two mini stat boxes.
 * TODO: Replace with real API data.
 */
const BANNER_DATA = {
  activeToday: "342",
  thisWeek: "1,156",
};

export default function WelcomeBanner() {
  return (
    /**
     * WELCOME CARD
     * White rounded card with a greeting and
     * two mini stat boxes below the description.
     */
    <div className={styles.welcomeCard}>

      {/** Section heading */}
      <h2 className={styles.welcomeTitle}>Welcome to BCM Manager</h2>
      <p className={styles.welcomeSubtitle}>
        Your comprehensive church administration system
      </p>

      {/** Divider */}
      <div className={styles.welcomeDivider} />

      {/** Description paragraph */}
      <p className={styles.welcomeDesc}>
        This dashboard provides you with an overview of your church&apos;s
        operations. Use the sidebar to navigate to different sections
        and manage your church efficiently.
      </p>

      {/**
       * MINI STAT BOXES
       * Two side-by-side colored boxes showing
       * active today and this week counts.
       */}
      <div className={styles.welcomeStats}>

        {/** Active Today — blue tint */}
        <div className={styles.welcomeStatBox} style={{ background: "#EEF4FF" }}>
          <p className={styles.welcomeStatLabel}>Active Today</p>
          <p className={styles.welcomeStatValue} style={{ color: "#009AF4" }}>
            {BANNER_DATA.activeToday}
          </p>
        </div>

        {/** This Week — green tint */}
        <div className={styles.welcomeStatBox} style={{ background: "#f0fdf4" }}>
          <p className={styles.welcomeStatLabel}>This Week</p>
          <p className={styles.welcomeStatValue} style={{ color: "#16a34a" }}>
            {BANNER_DATA.thisWeek}
          </p>
        </div>

      </div>
    </div>
  );
}