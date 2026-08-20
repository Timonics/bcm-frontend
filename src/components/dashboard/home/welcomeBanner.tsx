"use client";

/**
 * welcomeBanner.tsx
 *
 * Greeting card on the dashboard that shows two live counters:
 * - Active members today
 * - Active members this week
 *
 * Data is sourced from /dashboard/active-members. The hook caches for
 * 2 minutes, so we expose a manual refresh button + auto-refresh
 * every 60 seconds while the page is open.
 */

import { useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { useActiveMembers } from "@/hooks/useDashboard";
import styles from "@/styles/dashboardHome.module.css";

export default function WelcomeBanner() {
  const { data, isLoading, error, refetch, isFetching } =
    useActiveMembers();

  // Auto-refresh every 60 seconds while the dashboard is mounted.
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 60_000);
    return () => clearInterval(interval);
  }, [refetch]);

  const activeToday = data?.today ?? 0;
  const thisWeek = data?.thisWeek ?? 0;

  return (
    <div className={styles.welcomeCard}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className={styles.welcomeTitle}>Welcome to BCM Manager</h2>
          <p className={styles.welcomeSubtitle}>
            Your comprehensive church administration system
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="p-2 rounded-lg border border-[#EDF1F7] hover:bg-[#F7F9FC] disabled:opacity-60"
          aria-label="Refresh stats"
          title="Refresh now"
        >
          <RefreshCcw
            className={`w-4 h-4 text-[#8F9BB3] ${isFetching ? "animate-spin" : ""}`}
          />
        </button>
      </div>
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
            {isLoading ? "…" : activeToday.toLocaleString()}
          </p>
        </div>
        <div
          className={styles.welcomeStatBox}
          style={{ background: "#f0fdf4" }}
        >
          <p className={styles.welcomeStatLabel}>This Week</p>
          <p className={styles.welcomeStatValue} style={{ color: "#16a34a" }}>
            {isLoading ? "…" : thisWeek.toLocaleString()}
          </p>
        </div>
      </div>
      {error && (
        <p className="text-xs text-[#8F9BB3] mt-3">
          Counts refresh after sign-in. The backend exposes these via
          <span className="font-mono mx-1">/dashboard/active-members</span>.
        </p>
      )}
    </div>
  );
}
