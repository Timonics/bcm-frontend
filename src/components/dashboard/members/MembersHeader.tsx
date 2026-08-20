"use client";

/**
 * MembersHeader.tsx
 *
 * Page header for the Members section.
 * Shows: "Membership List" title + subtitle +
 * Import CSV button (opens the import modal) + Add Member button.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, UserPlus } from "lucide-react";
import ImportMembersModal from "./ImportMembersModal";
import styles from "@/styles/members.module.css";

export default function MembersHeader() {
  const router = useRouter();
  const [importOpen, setImportOpen] = useState(false);

  return (
    <>
      <div className={styles.pageHeader}>
        <div className={styles.pageTitleBlock}>
          <h1 className={styles.pageTitle}>Membership List</h1>
          <p className={styles.pageSubtitle}>
            Manage and view all church members
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            className={styles.importBtn}
            aria-label="Import CSV file"
            onClick={() => setImportOpen(true)}
          >
            <Upload width={16} height={16} aria-hidden="true" />
            Import CSV
          </button>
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

      <ImportMembersModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </>
  );
}
