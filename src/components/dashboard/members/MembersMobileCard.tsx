"use client";

/**
 * MembersMobileCard.tsx
 *
 * Single member card for mobile view.
 * Shown below 640px instead of the table.
 * Shows: avatar + name + ID + meta chips + status pills + actions.
 */

import { Eye, Pencil, Trash2, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import type { Member, MemberStatus } from "@/types/members.types";
import styles from "@/styles/members.module.css";

interface MembersMobileCardProps {
  member: Member;
}

/**
 * getStatusClass
 * Returns the CSS module class for a given status string.
 */
function getStatusClass(status: MemberStatus): string {
  const map: Record<MemberStatus, string> = {
    "Active": styles.statusActive,
    "Baptism": styles.statusBaptism,
    "ETS": styles.statusETS,
    "Pre Youth": styles.statusPreYouth,
    "Suspended": styles.statusSuspended,
    "Overgrown Band": styles.statusOvergrown,
  };
  return map[status] ?? "";
}

export default function MembersMobileCard({ member }: MembersMobileCardProps) {
  return (
    <div className={styles.memberCard}>

      {/** Top row: avatar + name + actions */}
      <div className={styles.memberCardTop}>

        {/** Avatar + name + ID */}
        <div className={styles.memberCardIdentity}>
          <div
            className={styles.avatar}
            style={{ background: member.avatarColor }}
            aria-label={`${member.name} avatar`}
          >
            {member.initials}
          </div>
          <div>
            <p className={styles.memberName}>{member.name}</p>
            <p className={styles.memberId}>{member.id}</p>
          </div>
        </div>

        {/** Action buttons */}
        <div className={styles.memberCardActions}>
          <button className={styles.actionBtn} aria-label={`View ${member.name}`}>
            <Eye width={16} height={16} />
          </button>
          <button className={styles.actionBtn} aria-label={`Edit ${member.name}`}>
            <Pencil width={16} height={16} />
          </button>
          <button
            className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
            aria-label={`Delete ${member.name}`}
          >
            <Trash2 width={16} height={16} />
          </button>
        </div>

      </div>

      {/** Meta chips: gender, age, band */}
      <div className={styles.memberCardMeta}>
        <span className={styles.memberCardMetaItem}>{member.gender}</span>
        <span className={styles.memberCardMetaItem}>Age {member.age}</span>
        <span className={styles.memberCardMetaItem}>{member.band}</span>
        {member.units.map((unit) => (
          <span key={unit} className={styles.memberCardMetaItem}>{unit}</span>
        ))}
      </div>

      {/** Status pills */}
      <div className={styles.statusPills}>
        {member.statuses.map((status) => (
          <span
            key={status}
            className={`${styles.statusPill} ${getStatusClass(status)}`}
          >
            {status}
          </span>
        ))}
      </div>

    </div>
  );
}