"use client";

/**
 * Header.tsx
 *
 * Sticky top bar for the dashboard.
 * Left: hamburger menu (mobile) + current page title.
 * Right: notification bell with dropdown + admin info + user avatar dropdown.
 * Notification bell dropdown closes when clicking outside.
 * User avatar dropdown contains logout (calls useAuth().logout).
 */

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, Bell, LogOut, User, ChevronDown } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";
import { useRecentActivity } from "@/hooks/useDashboard";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth.store";
import styles from "@/styles/dashboard.module.css";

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
    "/dashboard/notifications": "Notifications",
  };

interface HeaderProps {
  /** Called to open the mobile sidebar */
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  /** pathname — used to determine current page title */
  const pathname = usePathname();
  const router = useRouter();

  /**
   * notifOpen — controls notification dropdown visibility.
   * Toggled by clicking the bell button.
   * Closed by clicking outside via NotificationDropdown's useEffect.
   */
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const { data: activity } = useRecentActivity();
  const unreadCount = activity?.length ?? 0;

  const user = useAuthStore((s) => s.user);
  const { logout, isLoggingOut } = useAuth();

  const userMenuRef = useRef<HTMLDivElement | null>(null);

  /**
   * Click-outside to close the user menu dropdown.
   */
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        e.target instanceof Node &&
        !userMenuRef.current.contains(e.target)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  /**
   * pageTitle
   * Gets the display title for the current route.
   * Falls back to "Dashboard" if route not in map.
   */
  const pageTitle = PAGE_TITLES[pathname] ?? "Dashboard";

  /**
   * Display name / role / initial from the verified user payload.
   * Fallback chain: fullName → email → "Admin".
   */
  const displayName = user?.fullName?.trim() || user?.email || "Admin";
  const displayEmail = user?.email || "";
  const displayRole = (user?.roles && user.roles[0]) || "Administrator";
  const initialChar =
    (user?.fullName?.[0] ?? user?.email?.[0] ?? "A").toUpperCase();

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
  };

  const goToProfile = () => {
    setUserMenuOpen(false);
    router.push("/dashboard/members");
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <button
          onClick={onMenuClick}
          className={styles.hamburgerBtn}
          aria-label="Open navigation menu"
        >
          <Menu width={22} height={22} aria-hidden="true" />
        </button>
        <h1 className={styles.headerTitle}>{pageTitle}</h1>
      </div>

      <div className={styles.headerRight}>
        {/* Notification bell */}
        <div className={styles.notifWrapper}>
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            className={styles.notifBtn}
            aria-label={`Notifications — ${unreadCount} recent`}
            aria-expanded={notifOpen}
          >
            <Bell width={20} height={20} aria-hidden="true" />
          </button>
          {unreadCount > 0 && (
            <span className={styles.notifBadge} aria-hidden="true">
              {unreadCount}
            </span>
          )}
          {notifOpen && (
            <NotificationDropdown onClose={() => setNotifOpen(false)} />
          )}
        </div>

        {/* Admin info text — desktop only via CSS */}
        <div className={styles.adminInfo}>
          <p className={styles.adminName}>{displayName}</p>
          <p className={styles.adminRole}>{displayRole}</p>
        </div>

        {/* User menu (avatar + dropdown) */}
        <div ref={userMenuRef} className="relative">
          <button
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className={styles.adminAvatar}
            aria-label="Open user menu"
            aria-expanded={userMenuOpen}
          >
            {initialChar}
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-[calc(100%+10px)] w-64 bg-white rounded-xl border border-[#EDF1F7] shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b border-[#EDF1F7]">
                <p className="font-semibold text-[#222B45] truncate">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="text-xs text-[#8F9BB3] truncate">
                    {displayEmail}
                  </p>
                )}
                <p className="text-xs text-[#8F9BB3] mt-1">{displayRole}</p>
              </div>

              <button
                onClick={goToProfile}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#222B45] hover:bg-[#F7F9FC] text-left"
              >
                <User className="w-4 h-4 text-[#8F9BB3]" />
                My Profile
              </button>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60 border-t border-[#EDF1F7]"
              >
                <LogOut className="w-4 h-4" />
                {isLoggingOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          )}
        </div>

        {/* ChevronDown is for visual hint; smaller-screen fallback. Hidden on lg */}
        <span className="hidden lg:hidden" aria-hidden="true">
          <ChevronDown className="w-4 h-4 text-[#8F9BB3]" />
        </span>
      </div>
    </header>
  );
}
