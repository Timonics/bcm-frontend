"use client";

/**
 * MembersTable.tsx
 *
 * Desktop table view for the members list.
 * Columns: Name, Gender, Age, Band, Units, Status, Flags, Actions.
 * Shows skeleton rows during loading.
 * Hidden below 640px — MembersMobileCard renders instead.
 */

import {
  Eye,
  Pencil,
  Trash2,
  Clock,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";
import type { Member, MemberStatus, FlagType } from "@/types/members.types";
import MembersSkeleton from "./MembersSkeleton";
import styles from "@/styles/members.module.css";
import Link from "next/link";

interface MembersTableProps {
  members: Member[];
  isLoading: boolean;
  isError: boolean;
}

/**
 * getStatusClass
 * Maps a status string to its CSS Module class.
 */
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

/**
 * FlagIcon
 * Renders the correct flag icon based on flag type.
 * Returns null if no flag.
 */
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
  if (isError)
    return (
      <div className="h-70 flex items-center justify-center text-4xl font-bold">
        No Members Found
      </div>
    );

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        {/**
         * TABLE HEADER
         * Always visible — even during skeleton loading.
         */}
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
          {/**
           * SKELETON ROWS
           * Shown during loading — 1.5s from MemberService delay.
           */}
          {isLoading ? (
            <MembersSkeleton />
          ) : (
            /**
             * DATA ROWS
             * One row per member on the current page.
             */
            members.map((member) => (
              <tr key={member.id} className={styles.tr}>
                {/** NAME CELL — avatar + name + ID */}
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

                {/** GENDER CELL */}
                <td className={styles.td}>{member.gender}</td>

                {/** AGE CELL */}
                <td className={styles.td}>{member.age}</td>

                {/** BAND CELL */}
                <td className={styles.td}>{member.band}</td>

                {/** UNITS CELL — pill tags */}
                <td className={styles.td}>
                  <div className={styles.unitPills}>
                    {member.units.map((unit) => (
                      <span key={unit} className={styles.unitPill}>
                        {unit}
                      </span>
                    ))}
                  </div>
                </td>

                {/** STATUS CELL — colored pills */}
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

                {/** FLAGS CELL — colored icon */}
                <td className={styles.td}>
                  <div className={styles.flagCell}>
                    <FlagIcon flag={member.flag} />
                  </div>
                </td>

                {/**
                 * ACTIONS CELL
                 * View, Edit, Delete icon buttons.
                 * TODO: Wire up each when ready.
                 */}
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
                      onClick={() => {}}
                      className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                      aria-label={`Delete ${member.name}`}
                    >
                      <Trash2 width={16} height={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
