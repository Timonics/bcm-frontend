"use client";

/**
 * layout.tsx — Dashboard Route Group Layout
 *
 * Wraps all dashboard pages with the sidebar + header structure.
 * Manages sidebar open/close state for mobile.
 * Children render inside the main content area.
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
   * sidebarOpen — controls mobile sidebar visibility.
   * False by default — sidebar is hidden on mobile until
   * the hamburger button is clicked.
   */
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    /**
     * LAYOUT ROOT
     * Full viewport flex row.
     * Sidebar fixed left, content area fills right.
     */
    <div className={styles.layoutRoot}>

      {/**
       * SIDEBAR
       * Fixed left panel.
       * isOpen controls mobile slide-in behavior.
       * onClose called when overlay or close btn clicked.
       */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/**
       * CONTENT AREA
       * Right side — header on top, main below.
       * Has left margin on desktop to clear the sidebar.
       */}
      <div className={styles.contentArea}>

        {/**
         * HEADER
         * Sticky top bar.
         * onMenuClick opens the sidebar on mobile.
         */}
        <Header onMenuClick={() => setSidebarOpen(true)} />

        {/**
         * MAIN CONTENT
         * All dashboard page children render here.
         */}
        <main className={styles.main}>
          {children}
        </main>

      </div>
    </div>
  );
}