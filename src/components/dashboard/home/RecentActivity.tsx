"use client";

import { useRecentActivity } from "@/hooks/useDashboard";
import { Users, Crown, GraduationCap, Calendar } from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";

const getIconForType = (type: string) => {
  if (type.includes("member")) return Users;
  if (type.includes("leadership")) return Crown;
  if (type.includes("class")) return GraduationCap;
  return Calendar;
};

const getIconBgColor = (type: string) => {
  if (type.includes("member")) return "#EEF4FF";
  if (type.includes("leadership")) return "#fff7ed";
  if (type.includes("class")) return "#f0fdf4";
  return "#f5f3ff";
};

const getIconColor = (type: string) => {
  if (type.includes("member")) return "#2563eb";
  if (type.includes("leadership")) return "#ea580c";
  if (type.includes("class")) return "#16a34a";
  return "#7c3aed";
};

export default function RecentActivity() {
  const { data: activities, isLoading, error } = useRecentActivity();

  if (isLoading) {
    return <div className={styles.sectionCard}>Loading recent activity...</div>;
  }

  if (error) {
    return (
      <div className={styles.sectionCard}>Failed to load recent activity</div>
    );
  }

  const recent = activities || [];

  return (
    <div className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div>
          <h3 className={styles.sectionTitle}>Recent Activity</h3>
          <p className={styles.sectionSubtitle}>
            Latest updates from your church
          </p>
        </div>
      </div>
      <div className={styles.welcomeDivider} />
      <div className={styles.activityList}>
        {recent.map((activity, index) => {
          const Icon = getIconForType(activity.type);
          const iconBg = getIconBgColor(activity.type);
          const iconColor = getIconColor(activity.type);
          const time = new Date(activity.createdAt).toLocaleString();

          return (
            <div
              key={activity.title + index}
              className={styles.activityItem}
              style={{
                borderBottom:
                  index < recent.length - 1 ? "1px solid #EDF1F7" : "none",
              }}
            >
              <div
                className={styles.activityIconBox}
                style={{ background: iconBg }}
              >
                <Icon width={16} height={16} color={iconColor} />
              </div>
              <div className={styles.activityContent}>
                <p className={styles.activityTitle}>{activity.title}</p>
                <p className={styles.activityDesc}>{activity.description}</p>
                <p className={styles.activityTime}>{time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
