"use client";

/**
 * CommitteesHeader.tsx
 *
 * Header section for the Committees page.
 * Displays title, subtitle, and create button.
 */

import { Plus, Briefcase } from "lucide-react";
import styles from "@/styles/committees.module.css";

interface CommitteesHeaderProps {
  onCreateClick?: () => void;
}

export default function CommitteesHeader({
  onCreateClick,
}: CommitteesHeaderProps) {
  return (
    <div className={styles.pageHeader}>
      <div className={styles.pageTitleBlock}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#009AF4]/10 flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-[#009AF4]" />
          </div>
          <div>
            <h1 className={styles.pageTitle}>Committee Management</h1>
            <p className={styles.pageSubtitle}>
              Church projects and temporary committees
            </p>
          </div>
        </div>
      </div>

      <div className={styles.headerActions}>
        <button onClick={onCreateClick} className={styles.createBtn}>
          <Plus className="w-4 h-4" />
          Create New Project
        </button>
      </div>
    </div>
  );
}
