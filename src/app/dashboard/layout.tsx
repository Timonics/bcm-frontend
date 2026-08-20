"use client";

import { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar/Sidebar";
import Header from "@/components/dashboard/header/Header";
import AuthGuard from "@/components/auth/AuthGuard";
import styles from "@/styles/dashboard.module.css";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  return (
    <AuthGuard>
      <div className={styles.layoutRoot}>
        <Sidebar
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          desktopCollapsed={desktopCollapsed}
          onDesktopToggle={() => setDesktopCollapsed((prev) => !prev)}
        />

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
    </AuthGuard>
  );
}
