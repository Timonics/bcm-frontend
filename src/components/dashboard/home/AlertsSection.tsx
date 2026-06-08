"use client";

import { useRecentActivity } from "@/hooks/useDashboard";
import { useRouter } from "next/navigation";
import {
  Bell,
  Clock,
  AlertCircle,
  UserPlus,
  GraduationCap,
} from "lucide-react";
import styles from "@/styles/dashboardHome.module.css";

const getPriorityFromType = (type: string): "high" | "medium" | "success" => {
  if (type === "leadership_expiring" || type === "urgent") return "high";
  if (type === "member_pending") return "medium";
  return "success";
};

const getIconFromType = (type: string) => {
  if (type.includes("leadership")) return AlertCircle;
  if (type.includes("member")) return UserPlus;
  if (type.includes("class")) return GraduationCap;
  return AlertCircle;
};

export default function AlertsSection() {
  const router = useRouter();
  const { data: activities, isLoading, error } = useRecentActivity();

  // Take the first 3 or 4 activities as "alerts" – you can filter by type if needed
  const alerts = activities?.slice(0, 3) || [];

  if (isLoading) {
    return <div className={styles.sectionCard}>Loading alerts...</div>;
  }

  if (error) {
    return <div className={styles.sectionCard}>Failed to load alerts</div>;
  }

  return (
    <div className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div>
          <h3 className={styles.sectionTitle}>
            <Bell
              width={18}
              height={18}
              color="#009AF4"
              style={{
                display: "inline",
                marginRight: 8,
                verticalAlign: "middle",
              }}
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
        >
          View All
        </button>
      </div>
      <div className={styles.welcomeDivider} />
      <div className={styles.alertsList}>
        {alerts.map((activity) => {
          const priority = getPriorityFromType(activity.type);
          const priorityStyle = {
            high: { bg: "#fef2f2", color: "#dc2626", label: "High Priority" },
            medium: { bg: "#fff7ed", color: "#ea580c", label: "Medium" },
            success: { bg: "#f0fdf4", color: "#16a34a", label: "Success" },
          }[priority];
          const cardBg = {
            high: "#fffafa",
            medium: "#fffdf7",
            success: "#fafffe",
          }[priority];
          const Icon = getIconFromType(activity.type);
          const iconBg = {
            high: "#fef2f2",
            medium: "#fff7ed",
            success: "#f0fdf4",
          }[priority];
          const iconColor = priorityStyle.color;
          const timeAgo = new Date(activity.createdAt).toLocaleString();

          return (
            <div
              key={activity.title}
              className={styles.alertCard}
              style={{ background: cardBg }}
            >
              <div className={styles.alertTopRow}>
                <div
                  className={styles.alertIconBox}
                  style={{ background: iconBg }}
                >
                  <Icon width={16} height={16} color={iconColor} />
                </div>
                <div className={styles.alertTitleRow}>
                  <p className={styles.alertTitle}>{activity.title}</p>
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
              <p className={styles.alertDesc}>{activity.description}</p>
              <div className={styles.alertFooter}>
                <p className={styles.alertTime}>
                  <Clock width={12} height={12} /> {timeAgo}
                </p>
                <button className={styles.alertActionBtn}>View</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
