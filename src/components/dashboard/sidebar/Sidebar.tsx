"use client";

/**
 * Sidebar.tsx
 *
 * Left sidebar panel for the dashboard.
 * Contains: logo + church name at top, nav items list.
 * On mobile: slides in from left, has a close button.
 * On desktop: always visible, fixed left.
 */

import { X } from "lucide-react";
import { churchInfo } from "@/data/church-info";
import SidebarNav from "./SidebarNav";
import styles from "@/styles/dashboard.module.css";
import Image from "next/image";

/** Cloudinary URL for the church logo */
const LOGO_URL =
  "https://res.cloudinary.com/dkrjrfqpy/image/upload/v1774398572/cropped-csmc_logo-1-removebg-preview_xhs8eg.png";

interface SidebarProps {
  /** Whether the sidebar is open on mobile */
  isOpen: boolean;
  /** Called to close the sidebar on mobile */
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/**
       * MOBILE OVERLAY
       * Dark blurred backdrop behind sidebar on mobile.
       * Clicking it closes the sidebar.
       * Hidden on desktop via CSS.
       */}
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayVisible : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/**
       * SIDEBAR PANEL
       * Fixed left panel.
       * Slides in/out on mobile via CSS transform.
       * Always visible on desktop.
       */}
      <aside
        className={`${styles.sidebar} ${isOpen ? styles.sidebarVisible : ""}`}
        aria-label="Dashboard sidebar"
      >

        {/**
         * SIDEBAR HEADER
         * Logo image + church name + branch + close button.
         * Close button only functional on mobile.
         */}
        <div className={styles.sidebarHeader}>

          {/** Logo + church identity */}
          <div className={styles.sidebarBrand}>
            {/**
             * LOGO BOX
             * Light blue rounded square holding the church logo.
             * Uses Cloudinary image URL.
             */}
            <div className={styles.sidebarLogoBox}>
              <Image
                src={LOGO_URL}
                alt={`${churchInfo.name} logo`}
                className={styles.sidebarLogoImg}
                width={44}
                height={44}
              />
            </div>

            {/** Church name and branch stacked */}
            <div className={styles.sidebarBrandText}>
              <p className={styles.sidebarChurchName}>{churchInfo.name}</p>
              <p className={styles.sidebarChurchBranch}>{churchInfo.branch}</p>
            </div>
          </div>

          {/**
           * CLOSE BUTTON
           * Closes the sidebar on mobile.
           * Hidden on desktop since sidebar is always open.
           */}
          <button
            onClick={onClose}
            className={styles.sidebarCloseBtn}
            aria-label="Close sidebar"
          >
            <X width={18} height={18} aria-hidden="true" />
          </button>

        </div>

        {/**
         * SIDEBAR NAVIGATION
         * Full list of nav items with active state.
         * Passes onClose so clicking a link closes mobile sidebar.
         */}
        <SidebarNav onItemClick={onClose} />

      </aside>
    </>
  );
}