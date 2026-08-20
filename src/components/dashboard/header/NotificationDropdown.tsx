"use client";

import { useEffect, useRef } from "react";
import {
  Clock,
  Crown,
  Users,
  GraduationCap,
  UserPlus,
  Calendar,
  Activity,
} from "lucide-react";
import { useRecentActivity } from "@/hooks/useDashboard";
import styles from "@/styles/dashboard.module.css";

const typeIcon = (type: string) => {
  const t = (type || "").toLowerCase();
  if (t.includes("leadership") || t.includes("assignment")) return Crown;
  if (t.includes("member")) return UserPlus;
  if (t.includes("class") || t.includes("graduation")) return GraduationCap;
  if (t.includes("attendance") || t.includes("session")) return Calendar;
  if (t.includes("band") || t.includes("unit")) return Users;
  return Activity;
};

const typeIconBg = (type: string) => {
  const t = (type || "").toLowerCase();
  if (t.includes("leadership")) return { bg: "#fff7ed", fg: "#ea580c" };
  if (t.includes("member")) return { bg: "#eff6ff", fg: "#2563eb" };
  if (t.includes("class")) return { bg: "#f0fdf4", fg: "#16a34a" };
  if (t.includes("attendance")) return { bg: "#fff7ed", fg: "#ea580c" };
  return { bg: "#f5f3ff", fg: "#7c3aed" };
};

const formatRelative = (dateStr: string) => {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
};

interface NotificationDropdownProps {
  onClose: () => void;
}

export default function NotificationDropdown({ onClose }: NotificationDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: items, isLoading } = useRecentActivity();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const list = items ?? [];

  return (
    <div
      ref={dropdownRef}
      className={styles.notifDropdown}
      role="dialog"
      aria-label="Notifications"
    >
      <div className={styles.notifDropdownHeader}>
        <p className={styles.notifDropdownTitle}>Notifications</p>
        <p className={styles.notifDropdownSubtitle}>
          {list.length > 0
            ? `${list.length} recent item${list.length > 1 ? "s" : ""} from the dashboard feed`
            : "No recent activity"}
        </p>
      </div>

      <div className={styles.notifList}>
        {isLoading ? (
          <div className="p-6 text-center text-sm text-[#8F9BB3]">Loading...</div>
        ) : list.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#8F9BB3]">
            No notifications to show
          </div>
        ) : (
          list.map((n) => {
            const Icon = typeIcon(n.type);
            const colors = typeIconBg(n.type);
            return (
              <div key={`${n.type}-${n.createdAt}-${n.title}`} className={styles.notifItem}>
                <div
                  className={styles.notifItemIcon}
                  style={{ background: colors.bg }}
                >
                  <Icon width={16} height={16} color={colors.fg} aria-hidden="true" />
                </div>
                <div className={styles.notifItemContent}>
                  <p className={styles.notifItemTitle}>{n.title}</p>
                  <p className={styles.notifItemDesc}>{n.description}</p>
                  <p className={styles.notifItemTime}>
                    <Clock width={11} height={11} aria-hidden="true" />
                    {formatRelative(n.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className={styles.notifDropdownFooter}>
        <button
          className={styles.notifViewAllBtn}
          onClick={onClose}
          aria-label="Close notifications"
        >
          Close
        </button>
      </div>
    </div>
  );
}
