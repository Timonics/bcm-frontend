"use client";

/**
 * NotificationDropdown.tsx
 *
 * Dropdown panel showing recent notifications.
 * Rendered inside the header when bell is clicked.
 * Closes when clicking outside via useEffect listener.
 */

import { useEffect, useRef } from "react";
import { Clock, Crown, Users, GraduationCap } from "lucide-react";
import styles from "@/styles/dashboard.module.css";

/**
 * NOTIFICATIONS DATA
 * Static mock data for the notification list.
 * Replace with real API data when backend is ready.
 */
const NOTIFICATIONS = [
  {
    id: 1,
    title: "Leadership Term Expiring",
    description: "Michael Chen's tenure expires in 7 days",
    time: "2 hours ago",
    icon: Crown,
    /** Background and icon color for this notification type */
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
    unread: true,
  },
  {
    id: 2,
    title: "New Member Added",
    description: "Sarah Johnson joined Youth Band",
    time: "5 hours ago",
    icon: Users,
    iconBg: "#eff6ff",
    iconColor: "#2563eb",
    unread: true,
  },
  {
    id: 3,
    title: "Class Completed",
    description: "12 members completed Baptismal Class",
    time: "1 day ago",
    icon: GraduationCap,
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
    unread: true,
  },
];

interface NotificationDropdownProps {
  /** Called when clicking outside or "View All" */
  onClose: () => void;
}

export default function NotificationDropdown({
  onClose,
}: NotificationDropdownProps) {
  /**
   * dropdownRef
   * Ref attached to the dropdown container.
   * Used to detect clicks outside the dropdown.
   */
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /**
     * handleClickOutside
     * Closes the dropdown when user clicks
     * anywhere outside the dropdown panel.
     */
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    /** Attach listener on mount */
    document.addEventListener("mousedown", handleClickOutside);

    /** Clean up listener on unmount */
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={dropdownRef}
      className={styles.notifDropdown}
      role="dialog"
      aria-label="Notifications"
    >

      {/**
       * DROPDOWN HEADER
       * Title + unread count subtitle
       */}
      <div className={styles.notifDropdownHeader}>
        <p className={styles.notifDropdownTitle}>Notifications</p>
        <p className={styles.notifDropdownSubtitle}>
          You have {NOTIFICATIONS.filter((n) => n.unread).length} unread
          notifications
        </p>
      </div>

      {/**
       * NOTIFICATION LIST
       * Scrollable list of recent notifications.
       */}
      <div className={styles.notifList}>
        {NOTIFICATIONS.map((notif) => {
          const Icon = notif.icon;
          return (
            <div key={notif.id} className={styles.notifItem}>

              {/**
               * NOTIFICATION ICON BOX
               * Colored background matching notification type.
               */}
              <div
                className={styles.notifItemIcon}
                style={{ background: notif.iconBg }}
              >
                <Icon
                  width={16}
                  height={16}
                  color={notif.iconColor}
                  aria-hidden="true"
                />
              </div>

              {/** Notification text content */}
              <div className={styles.notifItemContent}>
                <p className={styles.notifItemTitle}>{notif.title}</p>
                <p className={styles.notifItemDesc}>{notif.description}</p>
                <p className={styles.notifItemTime}>
                  <Clock width={11} height={11} aria-hidden="true" />
                  {notif.time}
                </p>
              </div>

              {/** Blue unread dot on the right */}
              {notif.unread && (
                <div
                  className={styles.notifUnreadDot}
                  aria-label="Unread notification"
                />
              )}

            </div>
          );
        })}
      </div>

      {/**
       * DROPDOWN FOOTER
       * "View All Notifications" button
       */}
      <div className={styles.notifDropdownFooter}>
        <button
          className={styles.notifViewAllBtn}
          onClick={onClose}
          aria-label="View all notifications"
        >
          View All Notifications
        </button>
      </div>

    </div>
  );
}