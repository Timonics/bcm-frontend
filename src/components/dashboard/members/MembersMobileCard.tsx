"use client";

/**
 * MembersMobileCard.tsx
 *
 * Single member card for mobile view.
 * Shown below 640px instead of the table.
 *
 * Uses `<Link>` for view/edit and opens a confirm modal for delete.
 */

import { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { Member, MemberStatus } from "@/types/members.types";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useDeleteMember } from "@/hooks/useMembers";
import styles from "@/styles/members.module.css";

interface MembersMobileCardProps {
  member: Member;
}

function getStatusClass(status: MemberStatus): string {
  const map: Record<MemberStatus, string> = {
    Active: styles.statusActive,
    Baptism: styles.statusBaptism,
    ETS: styles.statusETS,
    "Pre Youth": styles.statusPreYouth,
    Suspended: styles.statusSuspended,
    "Overgrown Band": styles.statusOvergrown,
  };
  return map[status] ?? "";
}

export default function MembersMobileCard({ member }: MembersMobileCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { mutateAsync: deleteMember, isPending } = useDeleteMember();

  return (
    <>
      <div className={styles.memberCard}>
        <div className={styles.memberCardTop}>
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
              <p className={styles.memberId}>{member.memberCode}</p>
            </div>
          </div>

          <div className={styles.memberCardActions}>
            <Link
              href={`/dashboard/members/${member.id}`}
              className={styles.actionBtn}
              aria-label={`View ${member.name}`}
            >
              <Eye width={16} height={16} />
            </Link>
            <Link
              href={`/dashboard/members/${member.id}/edit`}
              className={styles.actionBtn}
              aria-label={`Edit ${member.name}`}
            >
              <Pencil width={16} height={16} />
            </Link>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
              aria-label={`Delete ${member.name}`}
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 width={16} height={16} />
            </button>
          </div>
        </div>

        <div className={styles.memberCardMeta}>
          <span className={styles.memberCardMetaItem}>{member.gender}</span>
          <span className={styles.memberCardMetaItem}>Age {member.age}</span>
          <span className={styles.memberCardMetaItem}>{member.band}</span>
          {member.units.map((unit) => (
            <span key={unit} className={styles.memberCardMetaItem}>
              {unit}
            </span>
          ))}
        </div>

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

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await deleteMember(member.id);
          setConfirmOpen(false);
        }}
        isLoading={isPending}
        title={`Delete ${member.name}?`}
        description="This action is permanent and can only be performed by a superadmin."
        confirmLabel="Delete Member"
      />
    </>
  );
}
