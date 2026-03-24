"use client";

/**
 * Sidebar.tsx
 *
 * Left sidebar panel for the dashboard.
 *
 * MOBILE behavior:
 * - Hidden off-screen by default
 * - Slides in when mobileOpen = true
 * - Has X close button in header
 * - Blurred dark overlay behind it
 *
 * DESKTOP behavior:
 * - Always visible, no overlay
 * - Arrow toggle button at the right edge
 * - Collapses to icon-only (72px) when toggled
 * - Arrow rotates 180deg when collapsed
 */

import { X, ChevronLeft } from "lucide-react";
import { churchInfo } from "@/data/church-info";
import SidebarNav from "./SidebarNav";
import styles from "@/styles/dashboard.module.css";
import Image from "next/image";

/** Cloudinary URL for the church logo */
const LOGO_URL =
  "https://res.cloudinary.com/dkrjrfqpy/image/upload/v1774398572/cropped-csmc_logo-1-removebg-preview_xhs8eg.png";

interface SidebarProps {
  /** Mobile: whether sidebar is slid in */
  mobileOpen: boolean;
  /** Mobile: closes the sidebar */
  onMobileClose: () => void;
  /** Desktop: whether sidebar is collapsed to icons only */
  desktopCollapsed: boolean;
  /** Desktop: toggles collapsed state */
  onDesktopToggle: () => void;
}

export default function Sidebar({
  mobileOpen,
  onMobileClose,
  desktopCollapsed,
  onDesktopToggle,
}: SidebarProps) {
  return (
    <>
      {/**
       * MOBILE OVERLAY
       * Blurred dark backdrop — mobile only.
       * Clicking closes the sidebar.
       */}
      <div
        className={`${styles.overlay} ${mobileOpen ? styles.overlayVisible : ""}`}
        onClick={onMobileClose}
        aria-hidden="true"
      />

      {/**
       * SIDEBAR PANEL
       * Applies collapsed class on desktop when toggled.
       * Applies visible class on mobile when open.
       */}
      <aside
        className={`
          ${styles.sidebar}
          ${mobileOpen ? styles.sidebarVisible : ""}
          ${desktopCollapsed ? styles.sidebarCollapsed : ""}
        `}
        aria-label="Dashboard sidebar"
      >
        {/**
         * DESKTOP TOGGLE ARROW BUTTON
         * Pinned to the right edge of the sidebar.
         * Arrow points left (collapse) or right (expand).
         * Rotates smoothly via CSS transition.
         * Hidden on mobile via CSS.
         */}
        <button
          onClick={onDesktopToggle}
          className={`${styles.sidebarToggleBtn} ${
            desktopCollapsed ? styles.sidebarToggleBtnCollapsed : ""
          }`}
          aria-label={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft
            width={16}
            height={16}
            className={`${styles.toggleArrow} ${
              desktopCollapsed ? styles.toggleArrowRotated : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {/**
         * SIDEBAR HEADER
         * Logo + church name + branch.
         * Mobile close button (X) on the right.
         */}
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarBrand}>
            {/**
             * LOGO BOX
             * Shows church logo from Cloudinary.
             */}
            <div className={styles.sidebarLogoBox}>
              <Image
                src={LOGO_URL}
                alt={`${churchInfo.name} logo`}
                className={styles.sidebarLogoImg}
                width={40}
                height={40}
              />
            </div>

            {/**
             * CHURCH NAME + BRANCH
             * Hidden when sidebar is collapsed on desktop.
             * Always visible on mobile.
             */}
            <div className={styles.sidebarBrandText}>
              <p className={styles.sidebarChurchName}>{churchInfo.name}</p>
              <p className={styles.sidebarChurchBranch}>{churchInfo.branch}</p>
            </div>
          </div>

          {/**
           * MOBILE CLOSE BUTTON
           * X icon — only shown on mobile via CSS.
           * Closes the sidebar on click.
           */}
          <button
            onClick={onMobileClose}
            className={styles.sidebarCloseBtn}
            aria-label="Close sidebar"
          >
            <X width={18} height={18} aria-hidden="true" />
          </button>
        </div>

        {/**
         * NAV ITEMS
         * Passes onMobileClose so clicking a link
         * closes the sidebar on mobile.
         */}
        <SidebarNav onItemClick={onMobileClose} />
      </aside>
    </>
  );
}
