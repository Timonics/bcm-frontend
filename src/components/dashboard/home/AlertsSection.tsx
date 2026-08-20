"use client";

/**
 * AlertsSection.tsx
 *
 * Shows the most recent activity items as alerts.
 * The View button on each alert opens a detail modal.
 * The View All button takes the user to the full notifications page.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Clock,
  AlertCircle,
  UserPlus,
  GraduationCap,
  Crown,
  Music,
  Grid3x3,
  Briefcase,
  Users,
  Activity,
} from "lucide-react";
import { useRecentActivity } from "@/hooks/useDashboard";
import type { RecentActivityItem } from "@/types/dashboard.types";
import AlertDetailModal from "./AlertDetailModal";
import styles from "@/styles/dashboardHome.module.css";

const getPriorityFromType = (type: string): "high" | "medium" | "success" => {
  if (type === "leadership_expiring" || type === "urgent") return "high";
  if (type === "member_pending") return "medium";
  return "success";
};

const getIconFromType = (type: string) => {
  if (type.includes("leadership")) return Crown;
  if (type.includes("band")) return Music;
  if (type.includes("unit")) return Grid3x3;
  if (type.includes("department")) return Briefcase;
  if (type.includes("member")) return UserPlus;
  if (type.includes("class")) return GraduationCap;
  if (type.includes("committee")) return Users;
  if (type.includes("attendance")) return Activity;
  return AlertCircle;
};

export default function AlertsSection() {
  const router = useRouter();
  const { data: activities, isLoading, error } = useRecentActivity();
  const [selected, setSelected] = useState<RecentActivityItem | null>(null);

  // Show up to 4 most-recent items as alerts
  const alerts = activities?.slice(0, 4) ?? [];

  if (isLoading) {
    return <div className={styles.sectionCard}>Loading alerts...</div>;
  }

  if (error) {
    return (
      <div className={styles.sectionCard}>
        <div className="p-6 text-center text-red-600 text-sm">
          Failed to load alerts. Sign in to see them.
        </div>
      </div>
    );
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
            Alerts &amp; Notifications
          </h3>
          <p className={styles.sectionSubtitle}>
            Recent system alerts and important notifications
          </p>
        </div>
        <button
          className={styles.viewAllBtn}
          onClick={() => router.push("/dashboard/notifications")}
        >
          View All
        </button>
      </div>
      <div className={styles.welcomeDivider} />

      {alerts.length === 0 ? (
        <div className="p-6 text-center text-[#8F9BB3]">
          <Bell className="w-10 h-10 mx-auto mb-2" />
          <p>No recent alerts</p>
        </div>
      ) : (
        <div className={styles.alertsList}>
          {alerts.map((activity, idx) => {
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
                key={`${activity.createdAt}-${idx}`}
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
                  <button
                    className={styles.alertActionBtn}
                    onClick={() => setSelected(activity)}
                  >
                    View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer link for accessibility */}
      <div className="p-3 text-center border-t border-[#EDF1F7] bg-[#F7F9FC]">
        <Link
          href="/dashboard/notifications"
          className="text-xs text-primary hover:underline"
        >
          See all notifications
        </Link>
      </div>

      <AlertDetailModal
        activity={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
