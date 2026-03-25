"use client";

/**
 * MembersStats.tsx
 *
 * 4 stat cards showing member counts.
 * Each card has a colored left border.
 *
 * TODO: Replace with real API data from
 * GET /api/members/stats when backend is ready.
 */

import styles from "@/styles/members.module.css";

interface MembersStatsProps {
  total: number;
  active: number;
  overgrown: number;
  suspended: number;
}

export default function MembersStats({
  total,
  active,
  overgrown,
  suspended,
}: MembersStatsProps) {

  /**
   * STAT_CARDS
   * Configuration for the 4 stat cards.
   * Each has a label, value, and border color.
   */
  const STAT_CARDS = [
    {
      label: "Total Members",
      value: total.toLocaleString(),
      borderColor: "#009AF4",
    },
    {
      label: "Active",
      value: active.toLocaleString(),
      borderColor: "#16a34a",
    },
    {
      label: "Overgrown",
      value: overgrown.toLocaleString(),
      borderColor: "#f59e0b",
    },
    {
      label: "Suspended",
      value: suspended.toLocaleString(),
      borderColor: "#ef4444",
    },
  ];

  return (
    <div className={styles.statsRow}>
      {STAT_CARDS.map((card) => (
        <div
          key={card.label}
          className={styles.statCard}
          style={{ borderLeftColor: card.borderColor }}
        >
          <p className={styles.statCardLabel}>{card.label}</p>
          <p className={styles.statCardValue}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}