"use client";

/**
 * CommitteeStats.tsx
 *
 * Displays the 4 stat cards for the Committee Management page.
 * Follows the same design pattern as StatsCards from the dashboard home.
 * Each card has: colored icon box, label, value, trend badge.
 */

import { Briefcase, Calendar, Users, Archive, CheckCircle, TrendingUp } from "lucide-react";
import styles from "@/styles/committees.module.css";
import type { ProjectsStats } from "@/types/committees.types";

interface CommitteeStatsProps {
  stats: ProjectsStats;
  onViewArchive?: () => void;
}

export default function CommitteeStats({ stats, onViewArchive }: CommitteeStatsProps) {
  const STATS = [
    {
      label: "Active Projects",
      value: stats.activeProjects.toLocaleString(),
      trend: "Currently Running",
      icon: CheckCircle,
      iconBg: "#dcfce7",
      iconColor: "#16a34a",
      trendBg: "#dcfce7",
      trendColor: "#16a34a",
      onClick: undefined,
    },
    {
      label: "Committees This Year",
      value: stats.currentYearCommittees.toLocaleString(),
      trend: new Date().getFullYear().toString(),
      icon: Briefcase,
      iconBg: "#EEF4FF",
      iconColor: "#009AF4",
      trendBg: "#EEF4FF",
      trendColor: "#009AF4",
      onClick: undefined,
    },
    {
      label: "Total Committee Members",
      value: stats.totalCommitteeMembers.toLocaleString(),
      trend: "Active Members",
      icon: Users,
      iconBg: "#eff6ff",
      iconColor: "#2563eb",
      trendBg: "#eff6ff",
      trendColor: "#2563eb",
      onClick: undefined,
    },
    {
      label: "Archived Projects",
      value: stats.archivedProjects.toLocaleString(),
      trend: "View Archive",
      icon: Archive,
      iconBg: "#f3f4f6",
      iconColor: "#6b7280",
      trendBg: "#f3f4f6",
      trendColor: "#6b7280",
      onClick: onViewArchive,
    },
  ];

  return (
    <div className={styles.statsGrid}>
      {STATS.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={styles.statCard}
            onClick={stat.onClick}
            style={{ cursor: stat.onClick ? "pointer" : "default" }}
          >
            <div className={styles.statCardTop}>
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

              <span
                className={styles.trendBadge}
                style={{
                  background: stat.trendBg,
                  color: stat.trendColor,
                }}
              >
                {stat.label === "Active Projects" && <TrendingUp className="w-3 h-3 inline mr-1" />}
                {stat.label === "Archived Projects" && <Archive className="w-3 h-3 inline mr-1" />}
                {stat.trend}
              </span>
            </div>

            <p className={styles.statLabel}>{stat.label}</p>
            <p className={styles.statValue}>{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}