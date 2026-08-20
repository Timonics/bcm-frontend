"use client";

/**
 * CommitteesTable.tsx
 *
 * Desktop table view for the committees/projects list.
 * Columns: Project Name, Project Type, Year, Committee Size, Status, Actions.
 * Shows skeleton rows during loading.
 * Follows the same pattern as MembersTable.
 */

import { Eye, Edit, Trash2, CheckCircle, Archive, Calendar, Users, Briefcase } from "lucide-react";
import type { Project, ProjectType, ProjectStatus } from "@/types/committees.types";
import CommitteesSkeleton from "./CommitteesSkeleton";
import styles from "@/styles/committees.module.css";
import { CompactProjectAlert } from "./ProjectNotificationAlert";

interface CommitteesTableProps {
  projects: Project[];
  isLoading: boolean;
  openMenuId: string | null;
  onOpenMenu: (id: string | null) => void;
  onViewDetails: (project: Project) => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  onMarkCompleted?: (id: string) => void;
  onReactivate?: (id: string) => void;
}

/**
 * getProjectTypeClass
 * Maps project type to its CSS Module class for the badge.
 */
function getProjectTypeClass(type: ProjectType): string {
  const map: Record<ProjectType, string> = {
    Evangelism: styles.typeEvangelism,
    Worship: styles.typeWorship,
    Education: styles.typeEducation,
    Infrastructure: styles.typeInfrastructure,
    Welfare: styles.typeWelfare,
    Youth: styles.typeYouth,
    General: styles.typeGeneral,
    Program: styles.typeGeneral,
    Event: styles.typeGeneral,
    Construction: styles.typeInfrastructure,
    Outreach: styles.typeWelfare,
  };
  return map[type] ?? styles.typeGeneral;
}

/**
 * getProjectTypeIcon
 * Returns the appropriate icon for the project type.
 */
function getProjectTypeIcon(type: ProjectType) {
  switch (type) {
    case "Evangelism":
      return <Globe className="w-4 h-4" />;
    case "Worship":
      return <Music className="w-4 h-4" />;
    case "Education":
      return <GraduationCap className="w-4 h-4" />;
    case "Infrastructure":
    case "Construction":
      return <Building2 className="w-4 h-4" />;
    case "Welfare":
    case "Outreach":
      return <Heart className="w-4 h-4" />;
    case "Youth":
      return <Users className="w-4 h-4" />;
    default:
      return <Briefcase className="w-4 h-4" />;
  }
}

/**
 * getStatusClass
 * Maps status to its CSS Module class.
 */
function getStatusClass(status: ProjectStatus): string {
  const map: Record<ProjectStatus, string> = {
    Active: styles.statusActive,
    Completed: styles.statusCompleted,
    Planned: styles.statusPlanned,
    Archived: styles.statusCompleted,
  };
  return map[status] ?? "";
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CommitteesTable({
  projects,
  isLoading,
  openMenuId,
  onOpenMenu,
  onViewDetails,
  onEditProject,
  onDeleteProject,
  onMarkCompleted,
  onReactivate,
}: CommitteesTableProps) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        {/* TABLE HEADER */}
        <thead className={styles.tableHead}>
          <tr>
            <th className={styles.th}>Project Name</th>
            <th className={styles.th}>Project Type</th>
            <th className={styles.th}>Year</th>
            <th className={styles.th}>Committee Size</th>
            <th className={styles.th}>Status</th>
            <th className={styles.th}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {isLoading ? (
            <CommitteesSkeleton />
          ) : (
            projects.map((project) => (
              <tr key={project.id} className={styles.tr}>
                {/* PROJECT NAME CELL — icon + name + description + dates */}
                <td className={styles.td}>
                  <div className={styles.projectNameCell}>
                    <div className={styles.projectIconBox}>
                      {getProjectTypeIcon(project.projectType)}
                    </div>
                    <div>
                      <p className={styles.projectName}>{project.projectName}</p>
                      {project.description && (
                        <p className={styles.projectDesc}>{project.description}</p>
                      )}
                      <div className={styles.projectDates}>
                        <Calendar className={styles.dateIcon} />
                        <span>{formatDate(project.startDate)}</span>
                        {project.endDate && (
                          <>
                            <span>→</span>
                            <span>{formatDate(project.endDate)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* PROJECT TYPE CELL — badge */}
                <td className={styles.td}>
                  <span className={`${styles.typeBadge} ${getProjectTypeClass(project.projectType)}`}>
                    {getProjectTypeIcon(project.projectType)}
                    <span className={styles.typeLabel}>{project.projectType}</span>
                  </span>
                </td>

                {/* YEAR CELL */}
                <td className={styles.td}>
                  <div className={styles.yearCell}>
                    <Calendar className={styles.yearIcon} />
                    <span>{project.year}</span>
                  </div>
                </td>

                {/* COMMITTEE SIZE CELL */}
                <td className={styles.td}>
                  <div className={styles.committeeSizeCell}>
                    <div className={styles.sizeIconBox}>
                      <Users className={styles.sizeIcon} />
                    </div>
                    <div>
                      <span className={styles.sizeNumber}>{project.committeeSize}</span>
                      <span className={styles.sizeLabel}>members</span>
                    </div>
                  </div>
                </td>

                {/* STATUS CELL — badge + progress bar */}
                <td className={styles.td}>
                  <div className={styles.statusCell}>
                    <span className={`${styles.statusBadge} ${getStatusClass(project.status)}`}>
                      {project.status === "Active" ? (
                        <CheckCircle className={styles.statusIcon} />
                      ) : (
                        <Archive className={styles.statusIcon} />
                      )}
                      {project.status}
                    </span>
                    {project.progress !== undefined && project.status === "Active" && (
                      <div className={styles.progressWrapper}>
                        <div className={styles.progressBar}>
                          <div
                            className={styles.progressFill}
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className={styles.progressText}>{project.progress}%</span>
                      </div>
                    )}
                  </div>
                </td>

                {/* ACTIONS CELL — dropdown menu */}
                <td className={styles.td}>
                  <div className={styles.actionButtons}>
                    <div className={styles.dropdownWrapper}>
                      <button
                        className={styles.actionBtn}
                        onClick={() => onOpenMenu(openMenuId === project.id ? null : project.id)}
                        aria-label="Project actions"
                      >
                        <MoreVertical className={styles.actionIcon} />
                      </button>

                      {openMenuId === project.id && (
                        <>
                          <div className={styles.dropdownBackdrop} onClick={() => onOpenMenu(null)} />
                          <div className={styles.dropdownMenu}>
                            <button
                              className={styles.dropdownItem}
                              onClick={() => {
                                onViewDetails(project);
                                onOpenMenu(null);
                              }}
                            >
                              <Eye className={styles.dropdownIcon} />
                              View Details
                            </button>
                            <button className={styles.dropdownItem}>
                              <Users className={styles.dropdownIcon} />
                              Manage Committee
                            </button>
                            <button
                              className={styles.dropdownItem}
                              onClick={() => {
                                onEditProject(project);
                                onOpenMenu(null);
                              }}
                            >
                              <Edit className={styles.dropdownIcon} />
                              Edit Project
                            </button>
                            <div className={styles.dropdownDivider} />
                            {project.status === "Active" ? (
                              <button
                                className={`${styles.dropdownItem} ${styles.dropdownItemSuccess}`}
                                onClick={() => onMarkCompleted?.(project.id)}
                              >
                                <CheckCircle className={styles.dropdownIcon} />
                                Mark as Completed
                              </button>
                            ) : (
                              <button
                                className={`${styles.dropdownItem} ${styles.dropdownItemPrimary}`}
                                onClick={() => onReactivate?.(project.id)}
                              >
                                <Clock className={styles.dropdownIcon} />
                                Reactivate Project
                              </button>
                            )}
                            <button
                              className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                              onClick={() => onDeleteProject(project.id)}
                            >
                              <Trash2 className={styles.dropdownIcon} />
                              Delete Project
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Inline Notification Alerts - Shown below their respective rows */}
      {!isLoading && projects.map((project) => (
        <div key={`alert-${project.id}`}>
          {project.id === "p1" && project.status === "Active" && (
            <div className={styles.inlineAlert}>
              <CompactProjectAlert
                type="leadership_expired"
                message="Chairperson position has expired and requires immediate replacement"
                severity="critical"
                onClick={() => onViewDetails(project)}
              />
            </div>
          )}
          {project.id === "p2" && project.status === "Active" && (
            <div className={styles.inlineAlert}>
              <CompactProjectAlert
                type="leadership_expiring"
                message="Secretary position will expire in 7 days"
                severity="warning"
                onClick={() => onViewDetails(project)}
              />
            </div>
          )}
          {project.id === "p3" && project.status === "Active" && (
            <div className={styles.inlineAlert}>
              <CompactProjectAlert
                type="no_leadership"
                message="No Coordinator assigned - project leadership incomplete"
                severity="warning"
                onClick={() => onViewDetails(project)}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Import missing icons and components
import { MoreVertical, Clock, Globe, Music, GraduationCap, Building2, Heart } from "lucide-react";