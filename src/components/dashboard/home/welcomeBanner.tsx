"use client";

import { useActiveMembers } from "@/hooks/useDashboard";
import styles from "@/styles/dashboardHome.module.css";

export default function WelcomeBanner() {
  const { data, isLoading, error } = useActiveMembers();

  const activeToday = data?.today ?? 0;
  const thisWeek = data?.thisWeek ?? 0;

  return (
    <div className={styles.welcomeCard}>
      <h2 className={styles.welcomeTitle}>Welcome to BCM Manager</h2>
      <p className={styles.welcomeSubtitle}>
        Your comprehensive church administration system
      </p>
      <div className={styles.welcomeDivider} />
      <p className={styles.welcomeDesc}>
        This dashboard provides you with an overview of your church&apos;s
        operations. Use the sidebar to navigate to different sections and manage
        your church efficiently.
      </p>
      <div className={styles.welcomeStats}>
        <div
          className={styles.welcomeStatBox}
          style={{ background: "#EEF4FF" }}
        >
          <p className={styles.welcomeStatLabel}>Active Today</p>
          <p className={styles.welcomeStatValue} style={{ color: "#009AF4" }}>
            {isLoading ? "..." : activeToday.toLocaleString()}
          </p>
        </div>
        <div
          className={styles.welcomeStatBox}
          style={{ background: "#f0fdf4" }}
        >
          <p className={styles.welcomeStatLabel}>This Week</p>
          <p className={styles.welcomeStatValue} style={{ color: "#16a34a" }}>
            {isLoading ? "..." : thisWeek.toLocaleString()}
          </p>
        </div>
      </div>
      {error && (
        <p className="text-red-500 text-sm mt-2">
          Failed to load activity counts
        </p>
      )}
    </div>
  );
}
