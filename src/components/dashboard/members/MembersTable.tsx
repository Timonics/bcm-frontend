"use client";

/**
 * MembersTable.tsx
 *
 * Desktop table view for the members list.
 * Columns: Name, Gender, Age, Band, Units, Status, Flags, Actions.
 *
 * The trash (delete) icon opens a confirmation modal before
 * dispatching DELETE /members/{id}. A more-menu (3-dot) pops a small
 * dropdown for additional actions (suspend, view profile).
 *
 * Hidden below 640px — MembersMobileCard renders instead.
 */

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  Pencil,
  Trash2,
  Clock,
  AlertTriangle,
  AlertCircle,
  MoreVertical,
  UserX,
} from "lucide-react";
import type { Member, MemberStatus, FlagType } from "@/types/members.types";
import MembersSkeleton from "./MembersSkeleton";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useDeleteMember } from "@/hooks/useMembers";
import styles from "@/styles/members.module.css";

interface MembersTableProps {
  members: Member[];
  isLoading: boolean;
  isError: boolean;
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

function FlagIcon({ flag }: { flag: FlagType }) {
  if (flag === "birthday") {
    return (
      <Clock
        width={18}
        height={18}
        className={styles.flagBirthday}
        aria-label="Birthday soon"
      />
    );
  }
  if (flag === "warning") {
    return (
      <AlertTriangle
        width={18}
        height={18}
        className={styles.flagWarning}
        aria-label="Needs attention"
      />
    );
  }
  if (flag === "suspended") {
    return (
      <AlertCircle
        width={18}
        height={18}
        className={styles.flagSuspended}
        aria-label="Suspended"
      />
    );
  }
  return null;
}

export default function MembersTable({
  members,
  isLoading,
  isError,
}: MembersTableProps) {
  // Each row keeps its own open-state for the actions dropdown
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Member | null>(null);

  const { mutateAsync: deleteMember, isPending: isDeleting } =
    useDeleteMember();

  if (isError)
    return (
      <div className="h-70 flex items-center justify-center text-4xl font-bold">
        No Members Found
      </div>
    );

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead className={styles.tableHead}>
          <tr>
            <th className={styles.th}>Name</th>
            <th className={styles.th}>Gender</th>
            <th className={styles.th}>Age</th>
            <th className={styles.th}>Band</th>
            <th className={styles.th}>Units</th>
            <th className={styles.th}>Status</th>
            <th className={styles.th}>Flags</th>
            <th className={styles.th}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {isLoading ? (
            <MembersSkeleton />
          ) : (
            members.map((member) => (
              <tr key={member.id} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.memberNameCell}>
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
                </td>

                <td className={styles.td}>{member.gender}</td>
                <td className={styles.td}>{member.age}</td>

                <td className={styles.td}>{member.band}</td>

                <td className={styles.td}>
                  <div className={styles.unitPills}>
                    {member.units.map((unit) => (
                      <span key={unit} className={styles.unitPill}>
                        {unit}
                      </span>
                    ))}
                  </div>
                </td>

                <td className={styles.td}>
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
                </td>

                <td className={styles.td}>
                  <div className={styles.flagCell}>
                    <FlagIcon flag={member.flag} />
                  </div>
                </td>

                <td className={styles.td}>
                  <div className={styles.actionButtons}>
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
                      onClick={() => setPendingDelete(member)}
                      className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                      aria-label={`Delete ${member.name}`}
                    >
                      <Trash2 width={16} height={16} />
                    </button>

                    {/* More menu */}
                    <div className="relative">
                      <button
                        onClick={() =>
                          setOpenMenuId(
                            openMenuId === member.id ? null : member.id,
                          )
                        }
                        className={styles.actionBtn}
                        aria-label={`More actions for ${member.name}`}
                      >
                        <MoreVertical width={16} height={16} />
                      </button>
                      {openMenuId === member.id && (
                        <div
                          className="absolute right-0 top-[calc(100%+4px)] z-20 w-44 bg-white rounded-lg border border-[#EDF1F7] shadow-lg overflow-hidden"
                          onMouseLeave={() => setOpenMenuId(null)}
                        >
                          <Link
                            href={`/dashboard/members/${member.id}`}
                            className="block px-3 py-2 text-sm hover:bg-[#F7F9FC]"
                          >
                            View Profile
                          </Link>
                          <Link
                            href={`/dashboard/members/${member.id}/edit`}
                            className="block px-3 py-2 text-sm hover:bg-[#F7F9FC]"
                          >
                            Edit Details
                          </Link>
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              // TODO: wire a suspend toggle once that
                              // endpoint is documented on the backend.
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-[#F7F9FC] inline-flex items-center gap-2"
                          >
                            <UserX className="w-4 h-4 text-[#8F9BB3]" />
                            Suspend
                          </button>
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              setPendingDelete(member);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-[#EDF1F7]"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteMember(pendingDelete.id);
          setPendingDelete(null);
        }}
        isLoading={isDeleting}
        title={`Delete ${pendingDelete?.name ?? "member"}?`}
        description="This action is permanent and can only be performed by a superadmin. The member record and their history will be removed."
        confirmLabel="Delete Member"
      />
    </div>
  );
}
