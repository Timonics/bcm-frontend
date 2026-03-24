"use client";

/**
 * SidebarNav.tsx
 *
 * Renders the list of navigation items in the sidebar.
 * Each item has an icon, label, and href.
 * Active state is determined by comparing current pathname.
 * Clicking an item navigates and closes mobile sidebar.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  Music,
  Briefcase,
  Grid3x3,
  Crown,
  GraduationCap,
  UserCheck,
  ClipboardCheck,
  BarChart2,
  Settings,
} from "lucide-react";
import styles from "@/styles/dashboard.module.css";

/**
 * NAV_ITEMS
 * Array of all sidebar navigation items.
 * Each item has: label, href, and icon component.
 * Add or remove items here to update the sidebar.
 */
const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: Home,
  },
  {
    label: "Members",
    href: "/dashboard/members",
    icon: Users,
  },
  {
    label: "Bands",
    href: "/dashboard/bands",
    icon: Music,
  },
  {
    label: "Departments",
    href: "/dashboard/departments",
    icon: Briefcase,
  },
  {
    label: "Units",
    href: "/dashboard/units",   
    icon: Grid3x3,
  },
  {
    label: "Leadership",
    href: "/dashboard/leadership",
    icon: Crown,
  },
  {
    label: "Classes",
    href: "/dashboard/classes",
    icon: GraduationCap,
  },
  {
    label: "Committees",
    href: "/dashboard/committees",
    icon: UserCheck,
  },
  {
    label: "Attendance",
    href: "/dashboard/attendance",
    icon: ClipboardCheck,
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: BarChart2,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

interface SidebarNavProps {
  /** Called when a nav item is clicked — closes mobile sidebar */
  onItemClick: () => void;
}

export default function SidebarNav({ onItemClick }: SidebarNavProps) {
  /**
   * pathname — current route path.
   * Used to determine which nav item is active.
   */
  const pathname = usePathname();

  /**
   * isActive
   * Returns true if the given href matches the current path.
   * Dashboard uses exact match, others use startsWith
   * so nested routes also highlight the parent item.
   */
  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className={styles.sidebarNav} aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {/** Nav item icon */}
            <Icon
              className={styles.navItemIcon}
              aria-hidden="true"
            />
            {/** Nav item label */}
            <span className={styles.navItemLabel}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}