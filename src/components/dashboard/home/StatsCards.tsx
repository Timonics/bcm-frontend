"use client";

/**
 * StatsCards.tsx
 *
 * Displays the 4 top-level stat cards on the dashboard home.
 * 2x2 grid on mobile, 4 columns on desktop.
 * Each card has: colored icon box, label, value, trend badge.
 *
 * TODO: Replace STATS mock data with real API call when
 * backend endpoint is ready. Suggested endpoint:
 * GET /api/dashboard/stats
 */

import { Users, Music, Crown, UserCheck } from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";
import { useDashboardOverview } from "@/hooks/useDashboard";

/**
 * StatItem interface
 * Shape of a single stat card's data.
 */
interface StatItem {
  /** Display label e.g. "Total Members" */
  label: string;
  /** Main value to display e.g. "1,284" */
  value: string;
  /** Trend badge text e.g. "+12%" */
  trend: string;
  /** Icon component from lucide-react */
  icon: React.ElementType;
  /** Background color of the icon box */
  iconBg: string;
  /** Color of the icon itself */
  iconColor: string;
  /** Background color of the trend badge */
  trendBg: string;
  /** Text color of the trend badge */
  trendColor: string;
}

export default function StatsCards() {
  const { data, isLoading, error } = useDashboardOverview();

  // Fallback values while loading or error
  const stats = {
    totalMembers: data?.totalMembers ?? 0,
    activeBands: data?.activeBands ?? 0,
    leadershipRoles: data?.leadershipRoles ?? 0,
    averageAttendance: data?.averageAttendance ?? 0,
  };

  const STATS_CONFIG: StatItem[] = [
    {
      label: "Total Members",
      value: stats.totalMembers.toLocaleString(),
      trend: "+12%",
      icon: Users,
      iconBg: "#EEF4FF",
      iconColor: "#2563eb",
      trendBg: "#EEF4FF",
      trendColor: "#2563eb",
    },
    {
      label: "Active Bands",
      value: stats.activeBands.toLocaleString(),
      trend: "+3",
      icon: Music,
      iconBg: "#f5f3ff",
      iconColor: "#7c3aed",
      trendBg: "#f5f3ff",
      trendColor: "#7c3aed",
    },
    {
      label: "Leadership Roles",
      value: stats.leadershipRoles.toLocaleString(),
      trend: "+8",
      icon: Crown,
      iconBg: "#fff7ed",
      iconColor: "#ea580c",
      trendBg: "#fff7ed",
      trendColor: "#ea580c",
    },
    {
      label: "Avg. Attendance",
      value: `${stats.averageAttendance}%`,
      trend: "+2%",
      icon: UserCheck,
      iconBg: "#f0fdf4",
      iconColor: "#16a34a",
      trendBg: "#f0fdf4",
      trendColor: "#16a34a",
    },
  ];

  if (isLoading) {
    // You can show skeleton cards here if desired
    return <div className={styles.statsGrid}>Loading stats...</div>;
  }

  if (error) {
    return <div className={styles.statsGrid}>Failed to load stats</div>;
  }

  return (
    /**
     * STATS GRID
     * 2 columns on mobile, 4 columns on desktop.
     */
    <div className={styles.statsGrid}>
      {STATS_CONFIG.map((stat) => {
        const Icon = stat.icon;
        return (
          /**
           * STAT CARD
           * White rounded card with shadow.
           * Each card is independent — easy to make clickable later.
           */
          <div key={stat.label} className={styles.statCard}>
            {/**
             * CARD TOP ROW
             * Icon box on left, trend badge on right.
             */}
            <div className={styles.statCardTop}>
              {/**
               * ICON BOX
               * Colored rounded square with the stat's icon.
               */}
              <div
                className={styles.statIconBox}
                style={{ background: stat.iconBg }}
              >
                <Icon
                  width={20}
                  height={20}
                  color={stat.iconColor}
                  aria-hidden="true"
                />
              </div>

              {/**
               * TREND BADGE
               * Small pill showing growth/change.
               * Color matches the stat's theme color.
               */}
              <span
                className={styles.trendBadge}
                style={{
                  background: stat.trendBg,
                  color: stat.trendColor,
                }}
              >
                ↗ {stat.trend}
              </span>
            </div>

            {/** Stat label — muted small text */}
            <p className={styles.statLabel}>{stat.label}</p>

            {/** Stat value — large bold number */}
            <p className={styles.statValue}>{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}
