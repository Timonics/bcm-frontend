"use client";

/**
 * RecentActivity.tsx
 *
 * Shows a list of recent activity items from the church.
 * Each item has a colored icon, title, description, and time.
 *
 * TODO: Replace ACTIVITIES mock data with real API call.
 * Suggested endpoint: GET /api/dashboard/recent-activity
 */

import { Users, Crown, GraduationCap, Calendar } from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";

/**
 * Activity interface
 * Shape of a single recent activity item.
 */
interface Activity {
  id: number;
  title: string;
  description: string;
  /** Relative time e.g. "2 hours ago" */
  time: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}

/**
 * ACTIVITIES
 * Mock recent activity data.
 * TODO: Replace with GET /api/dashboard/recent-activity response.
 */
const ACTIVITIES: Activity[] = [
  {
    id: 1,
    title: "New Member Added",
    description: "Sarah Johnson joined Youth Band",
    time: "2 hours ago",
    icon: Users,
    iconBg: "#EEF4FF",
    iconColor: "#2563eb",
  },
  {
    id: 2,
    title: "Leadership Change",
    description: "Michael Chen appointed as Choir Band Leader",
    time: "5 hours ago",
    icon: Crown,
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
  },
  {
    id: 3,
    title: "Class Completed",
    description: "12 members completed Baptismal Class",
    time: "1 day ago",
    icon: GraduationCap,
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
  },
  {
    id: 4,
    title: "Committee Meeting",
    description: "Youth Program committee meeting scheduled",
    time: "2 days ago",
    icon: Calendar,
    iconBg: "#f5f3ff",
    iconColor: "#7c3aed",
  },
];

export default function RecentActivity() {
  return (
    /**
     * RECENT ACTIVITY CARD
     * White card wrapping the activity list.
     */
    <div className={styles.sectionCard}>

      {/** Section heading */}
      <div className={styles.sectionHeader}>
        <div>
          <h3 className={styles.sectionTitle}>Recent Activity</h3>
          <p className={styles.sectionSubtitle}>
            Latest updates from your church
          </p>
        </div>
      </div>

      {/** Divider */}
      <div className={styles.welcomeDivider} />

      {/**
       * ACTIVITY LIST
       * Stacked rows with icon + text + time.
       */}
      <div className={styles.activityList}>
        {ACTIVITIES.map((activity, index) => {
          const Icon = activity.icon;
          return (
            /**
             * ACTIVITY ITEM
             * Flex row: icon box + text content.
             * Divider between items except the last.
             */
            <div
              key={activity.id}
              className={styles.activityItem}
              style={{
                borderBottom:
                  index < ACTIVITIES.length - 1
                    ? "1px solid #EDF1F7"
                    : "none",
              }}
            >

              {/**
               * ACTIVITY ICON BOX
               * Small colored rounded square.
               */}
              <div
                className={styles.activityIconBox}
                style={{ background: activity.iconBg }}
              >
                <Icon
                  width={16}
                  height={16}
                  color={activity.iconColor}
                  aria-hidden="true"
                />
              </div>

              {/** Activity text content */}
              <div className={styles.activityContent}>
                <p className={styles.activityTitle}>{activity.title}</p>
                <p className={styles.activityDesc}>{activity.description}</p>
                <p className={styles.activityTime}>{activity.time}</p>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}