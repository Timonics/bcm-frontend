"use client";

/**
 * QuickActions.tsx
 *
 * Row of 4 quick action shortcut cards.
 * Each card has a centered icon + label.
 * Clicking navigates to the relevant section.
 */

import { useRouter } from "next/navigation";
import {
  UserPlus,
  ClipboardCheck,
  BarChart2,
  Settings,
} from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";

/**
 * ACTION interface
 * Shape of a single quick action card.
 */
interface Action {
  label: string;
  icon: React.ElementType;
  href: string;
  iconBg: string;
  iconColor: string;
}

/**
 * ACTIONS
 * The 4 quick action shortcuts shown on the dashboard.
 * Add or remove items here to update the grid.
 */
const ACTIONS: Action[] = [
  {
    label: "Add Member",
    icon: UserPlus,
    href: "/dashboard/members",
    iconBg: "#EEF4FF",
    iconColor: "#009AF4",
  },
  {
    label: "Take Attendance",
    icon: ClipboardCheck,
    href: "/dashboard/attendance",
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
  },
  {
    label: "View Reports",
    icon: BarChart2,
    href: "/dashboard/reports",
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/dashboard/settings",
    iconBg: "#f5f3ff",
    iconColor: "#7c3aed",
  },
];

export default function QuickActions() {
  const router = useRouter();

  return (
    /**
     * QUICK ACTIONS CARD
     * White card wrapping the section heading and grid.
     */
    <div className={styles.sectionCard}>

      {/** Section heading + subtitle */}
      <div className={styles.sectionHeader}>
        <div>
          <h3 className={styles.sectionTitle}>
            {/** Bar chart icon before title */}
            <BarChart2
              width={18}
              height={18}
              color="#009AF4"
              aria-hidden="true"
              style={{ display: "inline", marginRight: 8, verticalAlign: "middle" }}
            />
            Quick Actions
          </h3>
          <p className={styles.sectionSubtitle}>Common tasks and shortcuts</p>
        </div>
      </div>

      {/** Divider */}
      <div className={styles.welcomeDivider} />

      {/**
       * ACTIONS GRID
       * 4 equal columns on desktop, 2 on mobile.
       */}
      <div className={styles.actionsGrid}>
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            /**
             * ACTION CARD
             * Clickable card with centered icon + label.
             * Navigates to action.href on click.
             */
            <button
              key={action.label}
              onClick={() => router.push(action.href)}
              className={styles.actionCard}
              aria-label={`Go to ${action.label}`}
            >
              {/**
               * ACTION ICON BOX
               * Colored square with icon centered.
               */}
              <div
                className={styles.actionIconBox}
                style={{ background: action.iconBg }}
              >
                <Icon
                  width={22}
                  height={22}
                  color={action.iconColor}
                  aria-hidden="true"
                />
              </div>

              {/** Action label */}
              <p className={styles.actionLabel}>{action.label}</p>

            </button>
          );
        })}
      </div>

    </div>
  );
}