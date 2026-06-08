"use client";

/**
 * [id]/page.tsx — Project Detail Page
 *
 * Displays detailed information about a specific committee project.
 * Uses useProjectDetail hook for data fetching.
 * Shows project info, leadership roles, committee members, and history.
 * Refactored to use CSS modules for styling.
 */

import { useState, useMemo } from "react";          // ✅ added useMemo
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Users,
  Edit,
  UserPlus,
  Clock,
  CheckCircle,
  MapPin,
  Mail,
  Phone,
  Crown,
  Target,
  Building2,
  Heart,
  Globe,
  Music,
  GraduationCap,
  FileText,
  AlertCircle,
  UserCheck,
  UserX,
  UserMinus,
  TrendingUp,
  Archive,
  MoreVertical,
} from "lucide-react";
import { useProjectDetail } from "@/hooks/useProjectDetail";
import EditProjectModal from "@/components/dashboard/committees/EditProjectModal";
import AssignCommitteeMemberModal from "@/components/dashboard/committees/AssignCommitteeMemberModal";
import { ProjectDetailSkeleton } from "@/components/dashboard/committees/ProjectDetailSkeleton";
import type { Project, LeadershipAssignment } from "@/types/committees.types";
import styles from "@/styles/projectDetail.module.css";

// ---------- Helper: transform raw API leadership assignments to UI shape ----------
// The API returns assignments for any roles that are assigned.
// We need to ensure exactly three roles (Chairperson, Secretary, Coordinator) exist.
// const   transformLeadershipAssignments = (
//   assignments: any[]  // raw from API (LeadershipAssignment from leadership service)
// ): LeadershipAssignment[] => {
//   const requiredRoles = ["Chairperson", "Secretary", "Coordinator"];

//   // Create a map of existing assignments keyed by role name
//   const roleMap = new Map();
//   assignments.forEach((assign) => {
//     const roleName = assign.role?.name;      // API has role.name
//     if (roleName && requiredRoles.includes(roleName)) {
//       roleMap.set(roleName, {
//         roleId: assign.id,                   // assignment ID, not role template ID
//         roleName: roleName,
//         isAssigned: true,
//         memberId: assign.memberId,
//         memberName: assign.memberName,
//         memberEmail: assign.memberEmail,
//         memberPhone: assign.memberPhone,
//         memberUnit: assign.memberUnit || "", // API may not have this; fallback
//         tenureStart: assign.startDate,
//         tenureEnd: assign.endDate,
//         statusBadge: assign.statusBadge,     // "Active", "Due", "Expired"
//         daysUntilExpiry: assign.daysUntilExpiry,
//       });
//     }
//   });

//   // Build final array with all three roles
//   return requiredRoles.map((roleName) => {
//     if (roleMap.has(roleName)) {
//       return roleMap.get(roleName);
//     } else {
//       // Vacant role
//       return {
//         roleId: roleName,        // use role name as ID for vacant roles
//         roleName: roleName,
//         isAssigned: false,
//         memberId: undefined,
//         memberName: undefined,
//         memberEmail: undefined,
//         memberPhone: undefined,
//         memberUnit: undefined,
//         tenureStart: undefined,
//         tenureEnd: undefined,
//         statusBadge: "Vacant",
//         daysUntilExpiry: undefined,
//       };
//     }
//   });
// };

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const {
    project,
    history,
    leadership,   // raw API assignments
    members,
    isLoading,
    isError,
    selectedMemberId,
    selectedLeaderRole,
    setSelectedMemberId,
    setSelectedLeaderRole,
    assignLeadership,
    assignMember,
    removeMember,
    updateProject,
    deleteProject,
  } = useProjectDetail(projectId);

  // Transform leadership to UI‑expected format (ensures all three roles)
  // const leadership = useMemo(
  //   () => transformLeadershipAssignments(rawLeadership),
  //   [rawLeadership]
  // );

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignMemberModalOpen, setIsAssignMemberModalOpen] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const calculateTenureStatus = (
    tenureEnd: string | undefined
  ): {
    status: "Active" | "Expiring Soon" | "Expired";
    daysRemaining: number;
  } => {
    if (!tenureEnd) return { status: "Expired", daysRemaining: -1 };
    const today = new Date();
    const endDate = new Date(tenureEnd);
    const diffTime = endDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysRemaining < 0) {
      return { status: "Expired", daysRemaining };
    } else if (daysRemaining <= 30) {
      return { status: "Expiring Soon", daysRemaining };
    } else {
      return { status: "Active", daysRemaining };
    }
  };

  const getProjectTypeIcon = (type: string) => {
    switch (type) {
      case "Evangelism":
        return <Globe className="w-5 h-5" />;
      case "Worship":
        return <Music className="w-5 h-5" />;
      case "Education":
        return <GraduationCap className="w-5 h-5" />;
      case "Infrastructure":
        return <Building2 className="w-5 h-5" />;
      case "Welfare":
        return <Heart className="w-5 h-5" />;
      case "Youth":
        return <Users className="w-5 h-5" />;
      case "Program":
        return <Target className="w-5 h-5" />;
      case "Event":
        return <Calendar className="w-5 h-5" />;
      case "Construction":
        return <Building2 className="w-5 h-5" />;
      case "Outreach":
        return <Heart className="w-5 h-5" />;
      default:
        return <Briefcase className="w-5 h-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case "Planned":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            <Clock className="w-3 h-3 mr-1" />
            Planned
          </Badge>
        );
      case "Completed":
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200"
          >
            <Archive className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      default:
        return null;
    }
  };

  const getHistoryIcon = (type: string) => {
    switch (type) {
      case "member_added":
        return <UserCheck className="w-4 h-4 text-green-600" />;
      case "member_removed":
        return <UserX className="w-4 h-4 text-red-600" />;
      case "status_change":
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
      case "project_updated":
        return <Edit className="w-4 h-4 text-orange-600" />;
      case "milestone_achieved":
        return <TrendingUp className="w-4 h-4 text-purple-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const calculateDaysRemaining = () => {
    if (!project?.endDate) return null;
    const today = new Date();
    const endDate = new Date(project.endDate);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = calculateDaysRemaining();

  const handleEditProject = (updatedProject: Project) => {
    updateProject({ id: projectId, data: updatedProject });
    setIsEditModalOpen(false);
  };

  const handleDeleteProject = () => {
    deleteProject();
    router.push("/dashboard/committees");
  };

  const getTenureClass = (status: string) => {
    if (status === "Expiring Soon") return styles.leadershipCardExpiring;
    if (status === "Expired") return styles.leadershipCardExpired;
    return "";
  };

  if (isLoading) {
    return <ProjectDetailSkeleton />;
  }

  if (isError || !project) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIconBox}>
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className={styles.errorTitle}>Project Not Found</h3>
        <p className={styles.errorMessage}>
          The project you're looking for doesn't exist or has been removed.
        </p>
        <Button
          onClick={() => router.push("/dashboard/committees")}
          className="bg-dprimary hover:bg-[#0086D6]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Back Button */}
      <button
        onClick={() => router.push("/dashboard/committees")}
        className={styles.backButton}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
      </button>

      {/* Header Section */}
      <div className={styles.headerCard}>
        <div className={styles.headerContent}>
          <div className={styles.headerGrid}>
            {/* Left: Project Info */}
            <div className={styles.projectInfo}>
              <div className={styles.projectHeader}>
                <div className={styles.projectIconBox}>
                  {getProjectTypeIcon(project.projectType)}
                </div>
                <div className={styles.projectDetails}>
                  <div className={styles.projectTitleRow}>
                    <h1 className={styles.projectName}>{project.projectName}</h1>
                    {getStatusBadge(project.status)}
                  </div>
                  <div className={styles.projectMeta}>
                    <div className={styles.metaItem}>
                      <Calendar className="w-4 h-4" />
                      <span className={styles.metaLabel}>{project.year}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Target className="w-4 h-4" />
                      <span>{project.projectType}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Users className="w-4 h-4" />
                      <span>{project.committeeSize} Committee Members</span>
                    </div>
                  </div>
                  {project.description && (
                    <p className={styles.projectDescription}>
                      {project.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Project Timeline */}
              <div className={styles.timelineCard}>
                <div className={styles.timelineHeader}>
                  <Clock className="w-4 h-4 text-dprimary" />
                  <p className={styles.timelineTitle}>Project Timeline</p>
                </div>
                <div className={styles.timelineGrid}>
                  <div className={styles.timelineItem}>
                    <p className={styles.timelineLabel}>Start Date</p>
                    <p className={styles.timelineValue}>
                      {formatDate(project.startDate)}
                    </p>
                  </div>
                  {project.endDate && (
                    <>
                      <div className={styles.timelineItem}>
                        <p className={styles.timelineLabel}>End Date</p>
                        <p className={styles.timelineValue}>
                          {formatDate(project.endDate)}
                        </p>
                      </div>
                      <div className={styles.timelineItem}>
                        <p className={styles.timelineLabel}>Time Remaining</p>
                        {daysRemaining !== null && (
                          <p
                            className={`${styles.timelineValue} ${
                              daysRemaining < 0
                                ? styles.timelineValueDanger
                                : daysRemaining <= 30
                                ? styles.timelineValueWarning
                                : styles.timelineValueSuccess
                            }`}
                          >
                            {daysRemaining < 0
                              ? `${Math.abs(daysRemaining)} days overdue`
                              : `${daysRemaining} days`}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
                {project.progress !== undefined && project.status === "Active" && (
                  <div className={styles.progressSection}>
                    <div className={styles.progressHeader}>
                      <p className={styles.progressLabel}>Progress</p>
                      <p className={styles.progressValue}>{project.progress}%</p>
                    </div>
                    <div className={styles.progressBar}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            <div className={styles.actionButtons}>
              <button
                onClick={() => setIsAssignMemberModalOpen(true)}
                className={styles.primaryBtn}
              >
                <UserPlus className="w-4 h-4" />
                Assign Members
              </button>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className={styles.outlineBtn}
              >
                <Edit className="w-4 h-4" />
                Edit Project
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Committee Leadership Section */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Crown className="w-5 h-5 text-dprimary" />
            Committee Leadership
          </h2>
        </div>
        <div className={styles.sectionContent}>
          <div className={styles.leadershipGrid}>
            {leadership.map((leader) => {
              const tenureInfo = leader.isAssigned
                ? calculateTenureStatus(leader.tenureEnd!)
                : null;
              const tenureClass = getTenureClass(tenureInfo?.status || "");

              return (
                <div
                  key={leader.roleId}
                  className={`${styles.leadershipCard} ${
                    !leader.isAssigned
                      ? styles.leadershipCardVacant
                      : tenureClass
                  }`}
                >
                  {/* Role Header */}
                  <div className={styles.leadershipRoleHeader}>
                    <div className={styles.leadershipRoleName}>
                      <Crown
                        className={`w-5 h-5 ${
                          leader.roleName === "Chairperson"
                            ? styles.leadershipRoleIconChair
                            : leader.roleName === "Secretary"
                            ? styles.leadershipRoleIconSecretary
                            : styles.leadershipRoleIconCoordinator
                        }`}
                      />
                      <h4 className={styles.leadershipRoleText}>
                        {leader.roleName}
                      </h4>
                    </div>

                    {leader.isAssigned && tenureInfo && (
                      <Badge
                        variant="outline"
                        className={
                          tenureInfo.status === "Expiring Soon"
                            ? "bg-amber-50 text-amber-700 border-amber-300"
                            : tenureInfo.status === "Expired"
                            ? "bg-red-50 text-red-700 border-red-300"
                            : "bg-green-50 text-green-700 border-green-200"
                        }
                      >
                        {tenureInfo.status === "Active" && (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        )}
                        {tenureInfo.status === "Expiring Soon" && (
                          <AlertCircle className="w-3 h-3 mr-1" />
                        )}
                        {tenureInfo.status === "Expired" && (
                          <Clock className="w-3 h-3 mr-1" />
                        )}
                        {tenureInfo.status}
                      </Badge>
                    )}

                    {!leader.isAssigned && (
                      <Badge
                        variant="outline"
                        className="bg-gray-50 text-gray-600 border-gray-300"
                      >
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Vacant
                      </Badge>
                    )}
                  </div>

                  {/* Assigned Member or Empty State */}
                  {leader.isAssigned ? (
                    <>
                      <div className={styles.leadershipMemberInfo}>
                        <div className="flex items-center gap-3 mb-3">
                          <div className={styles.leadershipMemberAvatar}>
                            <span className={styles.leadershipMemberInitials}>
                              {leader.memberName
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("")
                                .substring(0, 2)}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={styles.leadershipMemberName}>
                              {leader.memberName}
                            </p>
                            <p className={styles.leadershipMemberUnit}>
                              {leader.memberUnit || "—"}
                            </p>
                          </div>
                        </div>

                        <div className={styles.leadershipContactInfo}>
                          <div className={styles.contactRow}>
                            <Mail className={styles.contactIcon} />
                            <span className="truncate">{leader.memberEmail}</span>
                          </div>
                          <div className={styles.contactRow}>
                            <Phone className={styles.contactIcon} />
                            <span>{leader.memberPhone}</span>
                          </div>
                        </div>
                      </div>

                      {/* Tenure Information */}
                      <div className={styles.tenureCard}>
                        <div className={styles.tenureHeader}>
                          <Clock className="w-3 h-3 text-dprimary" />
                          <p className={styles.tenureTitle}>Tenure Period</p>
                        </div>
                        <div className={styles.tenureDates}>
                          <div>
                            <p className={styles.tenureLabel}>Start</p>
                            <p className={styles.tenureDate}>
                              {formatDate(leader.tenureStart!)}
                            </p>
                          </div>
                          <div>
                            <p className={styles.tenureLabel}>End</p>
                            <p className={styles.tenureDate}>
                              {formatDate(leader.tenureEnd!)}
                            </p>
                          </div>
                        </div>

                        {/* Expiry Warning */}
                        {tenureInfo && tenureInfo.status !== "Active" && (
                          <div
                            className={`${styles.expiryWarning} ${
                              tenureInfo.status === "Expiring Soon"
                                ? styles.expiryWarningExpiring
                                : styles.expiryWarningExpired
                            }`}
                          >
                            <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                            <span>
                              {tenureInfo.status === "Expiring Soon"
                                ? `Expires in ${tenureInfo.daysRemaining} days`
                                : `Expired ${Math.abs(tenureInfo.daysRemaining)} days ago`}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className={styles.leadershipActions}>
                        <button
                          className={`${styles.outlineBtn} ${styles.leadershipActionBtn}`}
                          onClick={() => setSelectedLeaderRole(leader.roleId)}
                        >
                          <UserX className="w-3 h-3 mr-2" />
                          Replace Leader
                        </button>
                        <button
                          className={`${styles.outlineBtn} ${styles.leadershipActionBtn}`}
                          style={{ borderColor: "#fecaca", color: "#dc2626" }}
                          onClick={() => setSelectedLeaderRole(leader.roleId)}
                        >
                          <UserMinus className="w-3 h-3 mr-2" />
                          End Leadership
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={styles.vacantState}>
                        <div className={styles.vacantIconBox}>
                          <UserPlus className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className={styles.vacantTitle}>No leader assigned</p>
                        <p className={styles.vacantSubtitle}>
                          This role is currently vacant
                        </p>
                      </div>

                      <button
                        className={`${styles.primaryBtn} ${styles.leadershipActionBtn}`}
                        onClick={() => setSelectedLeaderRole(leader.roleId)}
                      >
                        <UserPlus className="w-3 h-3 mr-2" />
                        Assign Leader
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Leadership Summary */}
          <div className={styles.leadershipSummary}>
            <div className={styles.summaryStats}>
              <div className={styles.summaryItem}>
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {
                      leadership.filter(
                        (l) =>
                          l.isAssigned &&
                          calculateTenureStatus(l.tenureEnd!).status === "Active"
                      ).length
                    }
                  </span>{" "}
                  Active
                </span>
              </div>
              <div className={styles.summaryItem}>
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {
                      leadership.filter(
                        (l) =>
                          l.isAssigned &&
                          calculateTenureStatus(l.tenureEnd!).status ===
                            "Expiring Soon"
                      ).length
                    }
                  </span>{" "}
                  Expiring
                </span>
              </div>
              <div className={styles.summaryItem}>
                <UserPlus className="w-4 h-4 text-gray-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {leadership.filter((l) => !l.isAssigned).length}
                  </span>{" "}
                  Vacant
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Committee Members Section */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Users className="w-5 h-5 text-dprimary" />
            Committee Members
          </h2>
          <button
            onClick={() => setIsAssignMemberModalOpen(true)}
            className={styles.primaryBtn}
          >
            <UserPlus className="w-4 h-4" />
            Add Member
          </button>
        </div>
        <div className={styles.sectionContent}>
          <div className={styles.membersTableWrapper}>
            <table className={styles.membersTable}>
              <thead className={styles.membersTableHead}>
                <tr>
                  <th className={styles.membersTh}>Member Name</th>
                  <th className={styles.membersTh}>Role</th>
                  <th className={styles.membersTh}>Band</th>
                  <th className={styles.membersTh}>Unit</th>
                  <th className={styles.membersTh}>Start Date</th>
                  <th className={styles.membersTh}>End Date</th>
                  <th className={styles.membersTh}>Status</th>
                  <th className={styles.membersTh}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className={styles.membersTr}>
                    <td className={styles.membersTd}>
                      <div className={styles.memberNameCell}>
                        <div
                          className={styles.memberAvatar}
                          style={{ background: member.avatarColor || "#009AF4/10" }}
                        >
                          <span className={styles.memberAvatarInitials}>
                            {member.initials ||
                              member.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .substring(0, 2)}
                          </span>
                        </div>
                        <div>
                          <p className={styles.memberNameText}>{member.name}</p>
                          <div className={styles.memberEmailRow}>
                            <Mail className="w-3 h-3" />
                            <span className="truncate max-w-37.5">
                              {member.email}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={styles.membersTd}>
                      <Badge
                        variant="outline"
                        className="bg-blue-50 text-blue-700 border-blue-200"
                      >
                        <Briefcase className="w-3 h-3 mr-1" />
                        {member.role}
                      </Badge>
                    </td>
                    <td className={styles.membersTd}>
                      <Badge
                        variant="outline"
                        className="bg-purple-50 text-purple-700 border-purple-200"
                      >
                        <Music className="w-3 h-3 mr-1" />
                        {member.band}
                      </Badge>
                    </td>
                    <td className={styles.membersTd}>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted" />
                        <span>{member.unit}</span>
                      </div>
                    </td>
                    <td className={styles.membersTd}>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-muted" />
                        {formatDate(member.startDate)}
                      </div>
                    </td>
                    <td className={styles.membersTd}>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-muted" />
                        {formatDate(member.endDate)}
                      </div>
                    </td>
                    <td className={styles.membersTd}>
                      <Badge
                        variant="outline"
                        className={
                          member.status === "Active"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : member.status === "Expiring Soon"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : member.status === "Expired"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-gray-50 text-gray-700 border-gray-200"
                        }
                      >
                        {member.status === "Active" && (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        )}
                        {member.status === "Expiring Soon" && (
                          <AlertCircle className="w-3 h-3 mr-1" />
                        )}
                        {member.status === "Expired" && (
                          <Clock className="w-3 h-3 mr-1" />
                        )}
                        {member.status === "Inactive" && (
                          <UserX className="w-3 h-3 mr-1" />
                        )}
                        {member.status}
                      </Badge>
                    </td>
                    <td className={styles.membersTd}>
                      <div className="relative">
                        <button
                          className={styles.outlineBtn}
                          style={{ padding: "0 12px", height: "32px" }}
                          onClick={() =>
                            setSelectedMemberId(
                              selectedMemberId === member.id ? null : member.id
                            )
                          }
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {selectedMemberId === member.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setSelectedMemberId(null)}
                            />
                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-border py-2 z-20">
                              <button
                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F7F9FC] flex items-center gap-3"
                                onClick={() => {
                                  console.log("View profile:", member.id);
                                  setSelectedMemberId(null);
                                }}
                              >
                                <Users className="w-4 h-4 text-dprimary" />
                                <div>
                                  <p className="font-medium">View Member Profile</p>
                                  <p className="text-xs text-muted">
                                    See full details
                                  </p>
                                </div>
                              </button>
                              <div className="h-px bg-border my-1" />
                              <button
                                className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F7F9FC] flex items-center gap-3"
                                onClick={() => {
                                  console.log("Edit role:", member.id);
                                  setSelectedMemberId(null);
                                }}
                              >
                                <Edit className="w-4 h-4 text-blue-600" />
                                <div>
                                  <p className="font-medium">Edit Role</p>
                                  <p className="text-xs text-muted">
                                    Change responsibilities
                                  </p>
                                </div>
                              </button>
                              <div className="h-px bg-border my-1" />
                              <button
                                className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                                onClick={() => {
                                  removeMember(member.id);
                                  setSelectedMemberId(null);
                                }}
                              >
                                <UserMinus className="w-4 h-4" />
                                <div>
                                  <p className="font-medium">End Membership</p>
                                  <p className="text-xs text-red-400">
                                    Remove from committee
                                  </p>
                                </div>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Member Summary */}
          <div className={styles.memberSummary}>
            <p className={styles.memberCount}>
              Showing{" "}
              <span className={styles.summaryCount}>{members.length}</span>{" "}
              committee members
            </p>
            <div className={styles.memberStats}>
              <div className={styles.memberStatItem}>
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {members.filter((m) => m.status === "Active").length}
                  </span>{" "}
                  Active
                </span>
              </div>
              <div className={styles.memberStatItem}>
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {members.filter((m) => m.status === "Expiring Soon").length}
                  </span>{" "}
                  Expiring Soon
                </span>
              </div>
              <div className={styles.memberStatItem}>
                <UserX className="w-4 h-4 text-gray-600" />
                <span>
                  <span className={styles.summaryCount}>
                    {members.filter((m) => m.status === "Inactive").length}
                  </span>{" "}
                  Inactive
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Project History Section */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Clock className="w-5 h-5 text-dprimary" />
            Project History
          </h2>
        </div>
        <div className={styles.sectionContent}>
          <div className={styles.historyList}>
            {history.map((item, index) => (
              <div key={item.id} className={styles.historyItem}>
                <div className={styles.historyIconWrapper}>
                  <div className={styles.historyIconBox}>
                    {getHistoryIcon(item.type)}
                  </div>
                  {index < history.length - 1 && (
                    <div className={styles.historyLine} />
                  )}
                </div>

                <div className={styles.historyContent}>
                  <div className={styles.historyHeader}>
                    <div>
                      <h4 className={styles.historyAction}>{item.action}</h4>
                      <p className={styles.historyPerformedBy}>
                        By {item.performedBy}
                      </p>
                    </div>
                    <div className={styles.historyDate}>
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.date)}
                    </div>
                  </div>
                  <p className={styles.historyDescription}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.viewMoreBtn}>
            <button className={styles.outlineBtn}>
              <FileText className="w-4 h-4 mr-2" />
              View Complete History
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditProject}
        onDelete={handleDeleteProject}
        project={project}
      />

      <AssignCommitteeMemberModal
        isOpen={isAssignMemberModalOpen}
        onClose={() => setIsAssignMemberModalOpen(false)}
        onAssign={(assignment) => {
          assignMember(assignment);
          setIsAssignMemberModalOpen(false);
        }}
        projectName={project.projectName}
        existingCommitteeMembers={[
          ...leadership
            .filter((l) => l.isAssigned)
            .map((l) => ({
              id: l.roleId,
              name: l.memberName!,
              role: l.roleName,
            })),
          ...members.map((m) => ({
            id: m.id,
            name: m.name,
            role: m.role,
          })),
        ]}
      />
    </div>
  );
}