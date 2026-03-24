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

/**
 * STATS
 * Mock data for the 4 stat cards.
 * TODO: Replace with data from GET /api/dashboard/stats
 */
const STATS: StatItem[] = [
  {
    label: "Total Members",
    value: "1,284",
    trend: "+12%",
    icon: Users,
    iconBg: "#EEF4FF",
    iconColor: "#2563eb",
    trendBg: "#EEF4FF",
    trendColor: "#2563eb",
  },
  {
    label: "Active Bands",
    value: "24",
    trend: "+3",
    icon: Music,
    iconBg: "#f5f3ff",
    iconColor: "#7c3aed",
    trendBg: "#f5f3ff",
    trendColor: "#7c3aed",
  },
  {
    label: "Leadership Roles",
    value: "156",
    trend: "+8",
    icon: Crown,
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
    trendBg: "#fff7ed",
    trendColor: "#ea580c",
  },
  {
    label: "Avg. Attendance",
    value: "94%",
    trend: "+2%",
    icon: UserCheck,
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
    trendBg: "#f0fdf4",
    trendColor: "#16a34a",
  },
];

export default function StatsCards() {
  return (
    /**
     * STATS GRID
     * 2 columns on mobile, 4 columns on desktop.
     */
    <div className={styles.statsGrid}>
      {STATS.map((stat) => {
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