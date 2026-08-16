"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BadgeAlert,
  Briefcase,
  Check,
  Eye,
  Filter,
  Grid3x3,
  List,
  Minus,
  Search,
  SquarePen,
  TrendingDown,
  TrendingUp,
  Users,
  UserPlus,
} from "lucide-react";
import CreateDepartmentModal from "@/components/dashboard/departments/CreateDepartmentModal";
import styles from "@/styles/departments.module.css";

type DepartmentCategory = "Administrative" | "Ministry" | "Support" | "Outreach";
type DepartmentStatus = "Active" | "Inactive";

interface DepartmentCard {
  id: string;
  name: string;
  headOfDepartment: string;
  description: string;
  category: DepartmentCategory;
  status: DepartmentStatus;
  totalMembers: number;
  activeMembers: number;
  unitsCount: number;
  leadershipAlerts: number;
  trend: "up" | "down" | "stable";
}

interface StatCard {
  label: string;
  value: number;
  icon: typeof Briefcase;
  iconTone: "blue" | "green" | "orange" | "purple";
}

const DEPARTMENTS: DepartmentCard[] = [
  {
    id: "children",
    name: "Children's Department",
    headOfDepartment: "Sister Grace Thompson",
    description: "Ministry to children from ages 0-12",
    category: "Ministry",
    status: "Active",
    totalMembers: 156,
    activeMembers: 142,
    unitsCount: 5,
    leadershipAlerts: 2,
    trend: "up",
  },
  {
    id: "youth",
    name: "Youth Department",
    headOfDepartment: "Brother Michael Johnson",
    description: "Ministry to teenagers and young adults",
    category: "Ministry",
    status: "Active",
    totalMembers: 234,
    activeMembers: 218,
    unitsCount: 7,
    leadershipAlerts: 0,
    trend: "up",
  },
  {
    id: "adult",
    name: "Adult Department",
    headOfDepartment: "Brother David Williams",
    description: "Ministry to adult members",
    category: "Ministry",
    status: "Active",
    totalMembers: 412,
    activeMembers: 389,
    unitsCount: 10,
    leadershipAlerts: 1,
    trend: "stable",
  },
  {
    id: "administration",
    name: "Administration Department",
    headOfDepartment: "Sister Patricia Brown",
    description: "Church administrative functions",
    category: "Administrative",
    status: "Active",
    totalMembers: 45,
    activeMembers: 43,
    unitsCount: 4,
    leadershipAlerts: 0,
    trend: "stable",
  },
  {
    id: "music",
    name: "Music Department",
    headOfDepartment: "Brother James Wilson",
    description: "All music and worship ministries",
    category: "Ministry",
    status: "Active",
    totalMembers: 89,
    activeMembers: 82,
    unitsCount: 6,
    leadershipAlerts: 3,
    trend: "up",
  },
  {
    id: "outreach",
    name: "Outreach Department",
    headOfDepartment: "Sister Mary Davis",
    description: "Evangelism and community outreach",
    category: "Outreach",
    status: "Active",
    totalMembers: 67,
    activeMembers: 61,
    unitsCount: 5,
    leadershipAlerts: 1,
    trend: "down",
  },
];

const CATEGORY_STYLES: Record<DepartmentCategory, string> = {
  Administrative: styles.categoryAdmin,
  Ministry: styles.categoryMinistry,
  Support: styles.categorySupport,
  Outreach: styles.categoryOutreach,
};

export default function DepartmentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedDepartmentForEdit, setSelectedDepartmentForEdit] = useState<string | null>(null);

  const statCards: StatCard[] = useMemo(
    () => [
      { label: "Total Departments", value: DEPARTMENTS.length, icon: Briefcase, iconTone: "blue" },
      {
        label: "Total Members",
        value: DEPARTMENTS.reduce((sum, dept) => sum + dept.totalMembers, 0),
        icon: Users,
        iconTone: "green",
      },
      {
        label: "Leadership Alerts",
        value: DEPARTMENTS.reduce((sum, dept) => sum + dept.leadershipAlerts, 0),
        icon: BadgeAlert,
        iconTone: "orange",
      },
      {
        label: "Active Departments",
        value: DEPARTMENTS.filter((dept) => dept.status === "Active").length,
        icon: Check,
        iconTone: "purple",
      },
    ],
    []
  );

  const filteredDepartments = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();

    if (!normalized) return DEPARTMENTS;

    return DEPARTMENTS.filter((dept) => {
      return [dept.name, dept.headOfDepartment, dept.description, dept.category]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [searchTerm]);

  const handleSaveDepartment = (data: any) => {
    console.log("New department saved:", data);
    // TODO: Send to API when backend is ready
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div className={styles.headerCopy}>
          <h1 className={styles.pageTitle}>Department Management</h1>
          <p className={styles.pageSubtitle}>Manage all church departments and their operations</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setIsCreateModalOpen(true)}
        >
          <UserPlus width={18} height={18} />
          Add Department
        </button>
      </div>

      <section className={styles.statsGrid} aria-label="Department summary stats">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <article key={stat.label} className={styles.statCard}>
              <div className={styles.statMeta}>
                <p className={styles.statLabel}>{stat.label}</p>
                <p className={styles.statValue}>{stat.value}</p>
              </div>
              <div className={`${styles.statIconBox} ${styles[`statIcon${stat.iconTone}`]}`}>
                <Icon width={24} height={24} />
              </div>
            </article>
          );
        })}
      </section>

      <section className={styles.toolbar} aria-label="Departments search and filters">
        <label className={styles.searchWrap}>
          <Search className={styles.searchIcon} width={18} height={18} aria-hidden="true" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className={styles.searchInput}
            placeholder="Search departments or heads..."
            aria-label="Search departments or heads"
          />
        </label>

        <div className={styles.viewToggle} role="group" aria-label="View mode">
          <button
            type="button"
            className={`${styles.viewButton} ${viewMode === "grid" ? styles.viewButtonActive : ""}`}
            aria-pressed={viewMode === "grid"}
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
          >
            <Grid3x3 width={18} height={18} />
          </button>
          <button
            type="button"
            className={`${styles.viewButton} ${viewMode === "list" ? styles.viewButtonActive : ""}`}
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
            aria-label="List view"
          >
            <List width={18} height={18} />
          </button>
        </div>

        <button type="button" className={styles.filterButton}>
          <Filter width={18} height={18} />
          Filters
        </button>
      </section>

      <section
        className={`${styles.cardsGrid} ${viewMode === "list" ? styles.cardsGridList : ""}`}
        aria-label="Departments list"
      >
        {filteredDepartments.map((dept) => {
          const cardClasses = [styles.unitCard, viewMode === "list" ? styles.unitCardList : ""]
            .filter(Boolean)
            .join(" ");

          return (
            <article key={dept.id} className={cardClasses}>
              <div className={styles.cardTop}>
                <div className={styles.cardIdentity}>
                  <div className={styles.cardIconBox}>
                    <Briefcase width={22} height={22} />
                  </div>

                  <div className={styles.cardHeadingBlock}>
                    <h2 className={styles.cardTitle}>{dept.name}</h2>
                    <p className={styles.cardCoordinator}>{dept.headOfDepartment}</p>
                  </div>
                </div>

                <div className={styles.cardTrend} aria-hidden="true">
                  {dept.trend === "up" && <TrendingUp width={18} height={18} />}
                  {dept.trend === "down" && <TrendingDown width={18} height={18} />}
                  {dept.trend === "stable" && <Minus width={18} height={18} className={styles.mutedIcon} />}
                </div>
              </div>

              <p className={styles.cardDescription}>{dept.description}</p>

              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${CATEGORY_STYLES[dept.category]}`}>
                  {dept.category}
                </span>
                <span className={`${styles.badge} ${styles.statusBadge}`}>{dept.status}</span>
                <span className={styles.badge}>{dept.unitsCount} units</span>
              </div>

              <div className={styles.membersRow}>
                <div className={styles.memberBlock}>
                  <span className={styles.metricLabel}>Members</span>
                  <span className={styles.metricSubLabel}>{dept.activeMembers} active</span>
                </div>
                <div className={styles.memberTotals}>
                  <strong>{dept.totalMembers} total</strong>
                  <span>{dept.totalMembers - dept.activeMembers} inactive</span>
                </div>
              </div>

              <div
                className={`${styles.alertBox} ${
                  dept.leadershipAlerts === 0 ? styles.alertSuccess : styles.alertWarning
                }`}
              >
                {dept.leadershipAlerts === 0 ? (
                  <Check width={16} height={16} />
                ) : (
                  <BadgeAlert width={16} height={16} />
                )}
                <span>
                  {dept.leadershipAlerts === 0
                    ? "All leadership positions current"
                    : `${dept.leadershipAlerts} leadership position${dept.leadershipAlerts > 1 ? "s" : ""} need attention`}
                </span>
              </div>

              <div className={styles.actionsRow}>
                <Link href={`/dashboard/departments/${dept.id}`} className={styles.actionButton}>
                  <Eye width={16} height={16} />
                  View
                </Link>
                <button
                  type="button"
                  className={styles.actionButton}
                  onClick={() => {
                    setSelectedDepartmentForEdit(dept.id);
                    setIsCreateModalOpen(true);
                  }}
                >
                  <SquarePen width={16} height={16} />
                  Edit
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {filteredDepartments.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No departments found</p>
          <p className={styles.emptyText}>Try a different search term or clear the current query.</p>
        </div>
      )}

      <CreateDepartmentModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedDepartmentForEdit(null);
        }}
        onSave={handleSaveDepartment}
        editData={
          selectedDepartmentForEdit
            ? {
                id: selectedDepartmentForEdit,
                name: DEPARTMENTS.find((d) => d.id === selectedDepartmentForEdit)?.name || "",
                code: selectedDepartmentForEdit.toUpperCase().substring(0, 3),
                description:
                  DEPARTMENTS.find((d) => d.id === selectedDepartmentForEdit)?.description || "",
                status: DEPARTMENTS.find((d) => d.id === selectedDepartmentForEdit)?.status as
                  | "Active"
                  | "Inactive",
                selectedRoles: ["head", "assistant"],
              }
            : undefined
        }
      />
    </div>
  );
}
