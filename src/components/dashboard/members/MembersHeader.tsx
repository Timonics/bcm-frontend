"use client";

/**
 * MembersHeader.tsx
 *
 * Page header for the Members section.
 * Shows: "Membership List" title + subtitle +
 * Import CSV button + Add Member button.
 *
 * NOTE: Buttons are UI-only for now.
 * TODO: Wire up Import CSV and Add Member when ready.
 */

import { Upload, UserPlus } from "lucide-react";
import styles from "@/styles/members.module.css";

export default function MembersHeader() {
  return (
    <div className={styles.pageHeader}>

      {/** Title + subtitle */}
      <div className={styles.pageTitleBlock}>
        <h1 className={styles.pageTitle}>Membership List</h1>
        <p className={styles.pageSubtitle}>
          Manage and view all church members
        </p>
      </div>

      {/** Action buttons */}
      <div className={styles.headerActions}>

        {/**
         * IMPORT CSV BUTTON
         * TODO: Wire up CSV import modal when ready.
         */}
        <button className={styles.importBtn} aria-label="Import CSV file">
          <Upload width={16} height={16} aria-hidden="true" />
          Import CSV
        </button>

        {/**
         * ADD MEMBER BUTTON
         * TODO: Wire up Add Member modal/page when ready.
         */}
        <button className={styles.addBtn} aria-label="Add new member">
          <UserPlus width={16} height={16} aria-hidden="true" />
          Add Member
        </button>

      </div>
    </div>
  );
}