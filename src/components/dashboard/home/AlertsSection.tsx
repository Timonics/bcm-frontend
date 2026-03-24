"use client";

/**
 * AlertsSection.tsx
 *
 * Shows recent system alerts and notifications.
 * Each alert has a priority badge and an action button.
 * "View All" link in the section header.
 *
 * TODO: Replace ALERTS mock data with real API call.
 * Suggested endpoint: GET /api/dashboard/alerts
 */

import { useRouter } from "next/navigation";
import { Bell, Clock, AlertCircle, UserPlus, GraduationCap } from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";

/**
 * Alert interface
 * Shape of a single alert item.
 */
interface Alert {
  id: number;
  title: string;
  description: string;
  /** Relative time string e.g. "2 hours ago" */
  timeAgo: string;
  /** Full date string e.g. "Jan 31, 2026, 10:15 AM" */
  timeDate: string;
  priority: "high" | "medium" | "success";
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  /** Label on the action button */
  actionLabel: string;
}

/**
 * ALERTS
 * Mock alert data for the dashboard.
 * TODO: Replace with GET /api/dashboard/alerts response.
 */
const ALERTS: Alert[] = [
  {
    id: 1,
    title: "Leadership Term Expiring Soon",
    description:
      "Michael Chen's tenure as Choir Band Leader expires in 7 days. Please review and assign a successor.",
    timeAgo: "2 hours ago",
    timeDate: "Jan 31, 2026, 10:15 AM",
    priority: "high",
    icon: AlertCircle,
    iconBg: "#fef2f2",
    iconColor: "#dc2626",
    actionLabel: "Review",
  },
  {
    id: 2,
    title: "New Member Pending Verification",
    description:
      "Sarah Johnson has been added to the Youth Band. Profile verification is pending.",
    timeAgo: "5 hours ago",
    timeDate: "Jan 31, 2026, 7:20 AM",
    priority: "medium",
    icon: UserPlus,
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
    actionLabel: "View Profile",
  },
  {
    id: 3,
    title: "Baptismal Class Completed",
    description:
      "12 members have successfully completed the Baptismal Class. Certificates are ready for distribution.",
    timeAgo: "1 day ago",
    timeDate: "Jan 30, 2026, 2:00 PM",
    priority: "success",
    icon: GraduationCap,
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
    actionLabel: "View Details",
  },
];

/**
 * PRIORITY_STYLES
 * Maps priority level to badge background and text color.
 */
const PRIORITY_STYLES = {
  high: { bg: "#fef2f2", color: "#dc2626", label: "High Priority" },
  medium: { bg: "#fff7ed", color: "#ea580c", label: "Medium" },
  success: { bg: "#f0fdf4", color: "#16a34a", label: "Success" },
};

/**
 * ALERT_CARD_BG
 * Background tint per priority for the card itself.
 */
const ALERT_CARD_BG = {
  high: "#fffafa",
  medium: "#fffdf7",
  success: "#fafffe",
};

export default function AlertsSection() {
  const router = useRouter();

  return (
    /**
     * ALERTS CARD
     * White card wrapping the alerts section.
     */
    <div className={styles.sectionCard}>

      {/**
       * SECTION HEADER
       * Title + subtitle on left, "View All" on right.
       */}
      <div className={styles.sectionHeader}>
        <div>
          <h3 className={styles.sectionTitle}>
            <Bell
              width={18}
              height={18}
              color="#009AF4"
              aria-hidden="true"
              style={{ display: "inline", marginRight: 8, verticalAlign: "middle" }}
            />
            Alerts & Notifications
          </h3>
          <p className={styles.sectionSubtitle}>
            Recent system alerts and important notifications
          </p>
        </div>
        <button
          className={styles.viewAllBtn}
          onClick={() => router.push("/dashboard/reports")}
          aria-label="View all alerts"
        >
          View All
        </button>
      </div>

      {/** Divider */}
      <div className={styles.welcomeDivider} />

      {/**
       * ALERTS LIST
       * Stacked list of alert cards.
       */}
      <div className={styles.alertsList}>
        {ALERTS.map((alert) => {
          const Icon = alert.icon;
          const priorityStyle = PRIORITY_STYLES[alert.priority];
          const cardBg = ALERT_CARD_BG[alert.priority];

          return (
            /**
             * ALERT CARD
             * Tinted background matching priority level.
             */
            <div
              key={alert.id}
              className={styles.alertCard}
              style={{ background: cardBg }}
            >

              {/**
               * ALERT TOP ROW
               * Icon + title + priority badge
               */}
              <div className={styles.alertTopRow}>

                {/** Colored icon box */}
                <div
                  className={styles.alertIconBox}
                  style={{ background: alert.iconBg }}
                >
                  <Icon
                    width={16}
                    height={16}
                    color={alert.iconColor}
                    aria-hidden="true"
                  />
                </div>

                {/** Title + badge row */}
                <div className={styles.alertTitleRow}>
                  <p className={styles.alertTitle}>{alert.title}</p>
                  {/**
                   * PRIORITY BADGE
                   * Color varies by priority level.
                   */}
                  <span
                    className={styles.priorityBadge}
                    style={{
                      background: priorityStyle.bg,
                      color: priorityStyle.color,
                      border: `1px solid ${priorityStyle.color}33`,
                    }}
                  >
                    {priorityStyle.label}
                  </span>
                </div>

              </div>

              {/** Alert description text */}
              <p className={styles.alertDesc}>{alert.description}</p>

              {/**
               * ALERT FOOTER
               * Timestamp on left, action button on right.
               */}
              <div className={styles.alertFooter}>
                <p className={styles.alertTime}>
                  <Clock
                    width={12}
                    height={12}
                    aria-hidden="true"
                  />
                  {alert.timeAgo} • {alert.timeDate}
                </p>
                <button
                  className={styles.alertActionBtn}
                  aria-label={`${alert.actionLabel} for ${alert.title}`}
                >
                  {alert.actionLabel}
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}