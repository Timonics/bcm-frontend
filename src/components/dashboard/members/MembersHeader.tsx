"use client";

/**
 * MembersHeader.tsx
 *
 * Page header for the Members section.
 * Shows: "Membership List" title + subtitle +
 * Import CSV button + Add Member button.
 *
 * Add Member navigates to /dashboard/members/add.
 * Import CSV is UI-only for now.
 * TODO: Wire up Import CSV modal when ready.
 */

import { useRouter } from "next/navigation";
import { Upload, UserPlus } from "lucide-react";
import styles from "@/styles/members.module.css";

export default function MembersHeader() {
  const router = useRouter();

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
         * UI only for now.
         * TODO: Wire up CSV import modal when ready.
         */}
        <button className={styles.importBtn} aria-label="Import CSV file">
          <Upload width={16} height={16} aria-hidden="true" />
          Import CSV
        </button>

        {/**
         * ADD MEMBER BUTTON
         * Navigates to the 4-step Add Member form.
         */}
        <button
          onClick={() => router.push("/dashboard/members/add")}
          className={styles.addBtn}
          aria-label="Add new member"
        >
          <UserPlus width={16} height={16} aria-hidden="true" />
          Add Member
        </button>
      </div>
    </div>
  );
}
