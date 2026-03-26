"use client";

/**
 * Header.tsx
 *
 * Sticky top bar for the dashboard.
 * Left: hamburger menu (mobile) + current page title.
 * Right: notification bell with dropdown + admin info + avatar.
 * Notification dropdown closes when clicking outside.
 */

import { useState } from "react";
import { Menu, Bell } from "lucide-react";
import { usePathname } from "next/navigation";
import NotificationDropdown from "./NotificationDropdown";
import styles from "@/styles/dashboard.module.css";

/** Total unread notification count shown on bell badge */
const UNREAD_COUNT = 3;

/**
 * PAGE_TITLES
 * Maps route paths to their display titles in the header.
 * Add new routes here as dashboard pages are built.
 */
const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/members": "Members",
  "/dashboard/bands": "Bands",
  "/dashboard/departments": "Departments",
  "/dashboard/units": "Units",
  "/dashboard/leadership": "Leadership",
  "/dashboard/classes": "Classes",
  "/dashboard/committees": "Committees",
  "/dashboard/attendance": "Attendance",
  "/dashboard/reports": "Reports",
  "/dashboard/settings": "Settings",
  "/dashboard/members/add": "Add Member",
};

interface HeaderProps {
  /** Called to open the mobile sidebar */
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  /** pathname — used to determine current page title */
  const pathname = usePathname();

  /**
   * notifOpen — controls notification dropdown visibility.
   * Toggled by clicking the bell button.
   * Closed by clicking outside via NotificationDropdown's useEffect.
   */
  const [notifOpen, setNotifOpen] = useState(false);

  /**
   * pageTitle
   * Gets the display title for the current route.
   * Falls back to "Dashboard" if route not in map.
   */
  const pageTitle = PAGE_TITLES[pathname] ?? "Dashboard";

  return (
    <header className={styles.header}>

      {/**
       * HEADER LEFT
       * Hamburger button (mobile only) + page title
       */}
      <div className={styles.headerLeft}>

        {/**
         * HAMBURGER BUTTON
         * Opens the sidebar on mobile.
         * Hidden on desktop via CSS.
         */}
        <button
          onClick={onMenuClick}
          className={styles.hamburgerBtn}
          aria-label="Open navigation menu"
        >
          <Menu width={22} height={22} aria-hidden="true" />
        </button>

        {/** Current page title */}
        <h1 className={styles.headerTitle}>{pageTitle}</h1>

      </div>

      {/**
       * HEADER RIGHT
       * Notification bell + admin name/role + avatar
       */}
      <div className={styles.headerRight}>

        {/**
         * NOTIFICATION BELL
         * Clicking toggles the dropdown.
         * Red badge shows unread count.
         */}
        <div className={styles.notifWrapper}>
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            className={styles.notifBtn}
            aria-label={`Notifications — ${UNREAD_COUNT} unread`}
            aria-expanded={notifOpen}
          >
            <Bell width={20} height={20} aria-hidden="true" />
          </button>

          {/** Red unread count badge */}
          {UNREAD_COUNT > 0 && (
            <span className={styles.notifBadge} aria-hidden="true">
              {UNREAD_COUNT}
            </span>
          )}

          {/**
           * NOTIFICATION DROPDOWN
           * Only renders when notifOpen is true.
           * Passes onClose to collapse when clicking outside.
           */}
          {notifOpen && (
            <NotificationDropdown onClose={() => setNotifOpen(false)} />
          )}
        </div>

        {/**
         * ADMIN INFO
         * Name + role text — hidden on small screens via CSS.
         */}
        <div className={styles.adminInfo}>
          <p className={styles.adminName}>Admin User</p>
          <p className={styles.adminRole}>Administrator</p>
        </div>

        {/**
         * ADMIN AVATAR
         * Blue circle with initial letter "A".
         * Replace with real user initial when auth is wired up.
         */}
        <div className={styles.adminAvatar} aria-label="Admin User">
          A
        </div>

      </div>
    </header>
  );
}