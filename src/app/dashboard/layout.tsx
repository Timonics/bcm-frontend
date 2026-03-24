"use client";

/**
 * layout.tsx — Dashboard Layout
 *
 * Manages sidebar open/close on mobile AND
 * sidebar collapsed/expanded on desktop.
 * Passes correct state to Sidebar and content area.
 */

import { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar/Sidebar";
import Header from "@/components/dashboard/header/Header";
import styles from "@/styles/dashboard.module.css";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /**
   * mobileOpen — controls mobile sidebar slide-in.
   * Only relevant below 1024px.
   */
  const [mobileOpen, setMobileOpen] = useState(false);

  /**
   * desktopCollapsed — controls desktop sidebar
   * collapsed (icons only) vs expanded (icons + labels).
   * Only relevant at 1024px and above.
   */
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  return (
    <div className={styles.layoutRoot}>

      {/**
       * SIDEBAR
       * Receives both mobile and desktop states.
       */}
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        desktopCollapsed={desktopCollapsed}
        onDesktopToggle={() => setDesktopCollapsed((prev) => !prev)}
      />

      {/**
       * CONTENT AREA
       * Shifts left margin when desktop sidebar collapses.
       */}
      <div
        className={`${styles.contentArea} ${
          desktopCollapsed ? styles.contentAreaCollapsed : ""
        }`}
      >
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className={styles.main}>
          {children}
        </main>
      </div>

    </div>
  );
}