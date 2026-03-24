/**
 * page.tsx — Dashboard Home Page
 *
 * Assembles all dashboard home components.
 * Each section is its own component — kept small and focused.
 * Children components handle their own data and styles.
 *
 * Component order from top to bottom:
 * 1. StatsCards     — 4 top-level stat cards
 * 2. WelcomeBanner  — greeting + mini stats
 * 3. QuickActions   — 4 shortcut action cards
 * 4. AlertsSection  — recent alerts with priority badges
 * 5. RecentActivity — latest church activity feed
 */

import StatsCards from "@/components/dashboard/home/StatsCards";
import WelcomeBanner from "@/components/dashboard/home/welcomeBanner";
import QuickActions from "@/components/dashboard/home/QuickActions";
import AlertsSection from "@/components/dashboard/home/AlertsSection";
import RecentActivity from "@/components/dashboard/home/RecentActivity";
import styles from "@/styles/dashboardHome.module.css";

export default function DashboardPage() {
  return (
    /**
     * PAGE WRAPPER
     * Flex column with consistent gap between sections.
     * Background color inherited from dashboard layout.
     */
    <div className={styles.pageWrapper}>

      {/**
       * STATS CARDS
       * 4 top-level KPI cards across the top.
       * 2 columns mobile, 4 columns desktop.
       */}
      <StatsCards />

      {/**
       * WELCOME BANNER
       * Greeting card with active today + this week stats.
       */}
      <WelcomeBanner />

      {/**
       * QUICK ACTIONS
       * 4 shortcut cards for common tasks.
       */}
      <QuickActions />

      {/**
       * ALERTS & NOTIFICATIONS
       * Recent system alerts with priority badges.
       */}
      <AlertsSection />

      {/**
       * RECENT ACTIVITY
       * Latest updates feed from the church.
       */}
      <RecentActivity />

    </div>
  );
}