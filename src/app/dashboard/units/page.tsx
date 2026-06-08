"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BadgeAlert,
  Check,
  Eye,
  Filter,
  Grid3x3,
  List,
  Minus,
  Search,
  SquarePen,
  TrendingUp,
  Users,
  UserPlus,
} from "lucide-react";
import CreateUnitModal from "@/components/dashboard/units/CreateUnitModal";
import styles from "@/styles/units.module.css";

type UnitCategory = "Administrative" | "Ministry" | "Support" | "Outreach";
type UnitStatus = "Active" | "Attention";

interface UnitCard {
  id: string;
  name: string;
  coordinator: string;
  description: string;
  category: UnitCategory;
  status: UnitStatus;
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  alertLabel: string;
  alertTone: "success" | "warning";
  trend: "steady" | "up";
}

interface StatCard {
  label: string;
  value: number;
  icon: typeof Grid3x3;
  iconTone: "blue" | "green" | "orange" | "purple";
}

const STAT_CARDS: StatCard[] = [
  { label: "Total Units", value: 8, icon: Grid3x3, iconTone: "blue" },
  { label: "Total Members", value: 197, icon: Users, iconTone: "green" },
  { label: "Leadership Alerts", value: 7, icon: BadgeAlert, iconTone: "orange" },
  { label: "Active Units", value: 8, icon: Check, iconTone: "purple" },
];

const UNITS: UnitCard[] = [
  {
    id: "teaching",
    name: "Teaching Unit",
    coordinator: "Brother Matthew King",
    description: "Responsible for teaching ministries, Sunday School, and Bible study classes",
    category: "Ministry",
    status: "Active",
    totalMembers: 28,
    activeMembers: 26,
    inactiveMembers: 2,
    alertLabel: "2 leadership positions need attention",
    alertTone: "warning",
    trend: "up",
  },
  {
    id: "media",
    name: "Media Team",
    coordinator: "Sister Rachel Adams",
    description: "Handles audio/visual, live streaming, and digital content creation",
    category: "Support",
    status: "Active",
    totalMembers: 15,
    activeMembers: 15,
    inactiveMembers: 0,
    alertLabel: "All leadership positions current",
    alertTone: "success",
    trend: "up",
  },
  {
    id: "welfare",
    name: "Welfare Unit",
    coordinator: "Sister Grace Wilson",
    description: "Member care, hospital visits, and compassionate ministry",
    category: "Support",
    status: "Active",
    totalMembers: 22,
    activeMembers: 20,
    inactiveMembers: 2,
    alertLabel: "1 leadership position needs attention",
    alertTone: "warning",
    trend: "steady",
  },
  {
    id: "protocol",
    name: "Protocol Unit",
    coordinator: "Brother David Lee",
    description: "Event planning, ushering, and church protocol management",
    category: "Administrative",
    status: "Active",
    totalMembers: 18,
    activeMembers: 17,
    inactiveMembers: 1,
    alertLabel: "All leadership positions current",
    alertTone: "success",
    trend: "steady",
  },
  {
    id: "outreach",
    name: "Outreach Unit",
    coordinator: "Brother James Parker",
    description: "Evangelism, community outreach, and missionary activities",
    category: "Outreach",
    status: "Active",
    totalMembers: 35,
    activeMembers: 32,
    inactiveMembers: 3,
    alertLabel: "1 leadership position needs attention",
    alertTone: "warning",
    trend: "up",
  },
  {
    id: "music",
    name: "Music Ministry",
    coordinator: "Sister Mary Johnson",
    description: "Choir, instrumentalists, and worship music coordination",
    category: "Ministry",
    status: "Active",
    totalMembers: 42,
    activeMembers: 40,
    inactiveMembers: 2,
    alertLabel: "All leadership positions current",
    alertTone: "success",
    trend: "up",
  },
  {
    id: "finance",
    name: "Finance Unit",
    coordinator: "Brother Thomas Chen",
    description: "Financial management, accounting, and treasury functions",
    category: "Administrative",
    status: "Active",
    totalMembers: 12,
    activeMembers: 12,
    inactiveMembers: 0,
    alertLabel: "All leadership positions current",
    alertTone: "success",
    trend: "steady",
  },
  {
    id: "youth",
    name: "Youth Ministry",
    coordinator: "Sister Emily Davis",
    description: "Youth programs, mentorship, and young adult activities",
    category: "Ministry",
    status: "Active",
    totalMembers: 25,
    activeMembers: 23,
    inactiveMembers: 2,
    alertLabel: "3 leadership positions need attention",
    alertTone: "warning",
    trend: "up",
  },
];

const CATEGORY_STYLES: Record<UnitCategory, string> = {
  Administrative: styles.categoryAdmin,
  Ministry: styles.categoryMinistry,
  Support: styles.categorySupport,
  Outreach: styles.categoryOutreach,
};

export default function UnitsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedUnitForEdit, setSelectedUnitForEdit] = useState<string | null>(null);

  const filteredUnits = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();

    if (!normalized) return UNITS;

    return UNITS.filter((unit) => {
      return [unit.name, unit.coordinator, unit.description, unit.category]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [searchTerm]);

  const handleSaveUnit = (data: any) => {
    console.log("New unit created:", data);
    // TODO: Send to API when backend is ready
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div className={styles.headerCopy}>
          <h1 className={styles.pageTitle}>Unit Management</h1>
          <p className={styles.pageSubtitle}>Manage all church units and their operations</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setIsCreateModalOpen(true)}
        >
          <UserPlus width={18} height={18} />
          Add New Unit
        </button>
      </div>

      <section className={styles.statsGrid} aria-label="Unit summary stats">
        {STAT_CARDS.map((stat) => {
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

      <section className={styles.toolbar} aria-label="Units search and filters">
        <label className={styles.searchWrap}>
          <Search className={styles.searchIcon} width={18} height={18} aria-hidden="true" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className={styles.searchInput}
            placeholder="Search units or coordinators..."
            aria-label="Search units or coordinators"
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
        aria-label="Units list"
      >
        {filteredUnits.map((unit) => {
          const cardClasses = [styles.unitCard, viewMode === "list" ? styles.unitCardList : ""]
            .filter(Boolean)
            .join(" ");

          return (
            <article key={unit.id} className={cardClasses}>
              <div className={styles.cardTop}>
                <div className={styles.cardIdentity}>
                  <div className={styles.cardIconBox}>
                    <Grid3x3 width={22} height={22} />
                  </div>

                  <div className={styles.cardHeadingBlock}>
                    <h2 className={styles.cardTitle}>{unit.name}</h2>
                    <p className={styles.cardCoordinator}>{unit.coordinator}</p>
                  </div>
                </div>

                <div className={styles.cardTrend} aria-hidden="true">
                  {unit.trend === "up" ? <TrendingUp width={18} height={18} /> : <MinusIcon />}
                </div>
              </div>

              <p className={styles.cardDescription}>{unit.description}</p>

              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${CATEGORY_STYLES[unit.category]}`}>
                  {unit.category}
                </span>
                <span className={`${styles.badge} ${styles.statusBadge}`}>{unit.status}</span>
              </div>

              <div className={styles.membersRow}>
                <div className={styles.memberBlock}>
                  <span className={styles.metricLabel}>Members</span>
                  <span className={styles.metricSubLabel}>{unit.activeMembers} active</span>
                </div>
                <div className={styles.memberTotals}>
                  <strong>{unit.totalMembers} total</strong>
                  <span>{unit.inactiveMembers} inactive</span>
                </div>
              </div>

              <div
                className={`${styles.alertBox} ${
                  unit.alertTone === "success" ? styles.alertSuccess : styles.alertWarning
                }`}
              >
                {unit.alertTone === "success" ? (
                  <Check width={16} height={16} />
                ) : (
                  <BadgeAlert width={16} height={16} />
                )}
                <span>{unit.alertLabel}</span>
              </div>

              <div className={styles.actionsRow}>
                <Link href={`/dashboard/units/${unit.id}`} className={styles.actionButton}>
                  <Eye width={16} height={16} />
                  View
                </Link>
                <button 
                  type="button" 
                  className={styles.actionButton}
                  onClick={() => {
                    setSelectedUnitForEdit(unit.id);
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

      {filteredUnits.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No units found</p>
          <p className={styles.emptyText}>Try a different search term or clear the current query.</p>
        </div>
      )}

      <CreateUnitModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedUnitForEdit(null);
        }}
        onSave={handleSaveUnit}
        editData={selectedUnitForEdit ? {
          id: selectedUnitForEdit,
          name: UNITS.find(u => u.id === selectedUnitForEdit)?.name || "",
          code: selectedUnitForEdit.toUpperCase().substring(0, 3),
          description: UNITS.find(u => u.id === selectedUnitForEdit)?.description || "",
          status: UNITS.find(u => u.id === selectedUnitForEdit)?.status as "Active" | "Inactive",
          selectedRoles: ["head", "assistant"],
        } : undefined}
      />
    </div>
  );
}

function MinusIcon() {
  return <Minus width={18} height={18} className={styles.mutedIcon} />;
}