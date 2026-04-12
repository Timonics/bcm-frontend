"use client";

/**
 * committees/page.tsx — Committee Management Overview Page
 *
 * Refactored version using CSS modules for all styling.
 * Follows the same pattern as members.module.css.
 */

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  Plus,
  Users,
  Archive,
  Search,
  Filter,
  FileDown,
  CheckCircle,
  Calendar,
  ChevronDown,
  BarChart3,
} from "lucide-react";
import { useCommittees } from "@/hooks/useCommittees";
import CreateProjectModal from "@/components/dashboard/committees/CreateProjectModal";
import EditProjectModal from "@/components/dashboard/committees/EditProjectModal";
import CommitteeArchivePage from "@/components/dashboard/committees/CommitteeArchivePage";
import CommitteesTable from "@/components/dashboard/committees/CommitteesTable";
import type { Project } from "@/types/committees.types";
import styles from "@/styles/committees.module.css";

export default function CommitteeManagementOverview() {
  const router = useRouter();

  const {
    projects,
    stats,
    isLoading,
    searchQuery,
    setSearchQuery,
    selectedYear,
    setSelectedYear,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    showFilters,
    setShowFilters,
    openMenuId,
    setOpenMenuId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedProject,
    setSelectedProject,
    viewMode,
    setViewMode,
    createProject,
    updateProject,
    deleteProject,
  } = useCommittees();

  const availableYears = ["2025", "2024", "2023", "2022", "2021"];

  const handleSaveProject = (newProject: Project) => {
    createProject(newProject);
  };

  const handleEditProject = (updatedProject: Project) => {
    updateProject({ id: updatedProject.id, data: updatedProject });
  };

  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId);
  };

  const handleViewDetails = (project: Project) => {
    router.push(`/dashboard/committees/${project.id}`);
  };

  const activeFilterCount = [
    searchQuery && "search",
    selectedYear !== "all" && selectedYear,
    statusFilter !== "all" && statusFilter,
    typeFilter !== "all" && typeFilter,
  ].filter(Boolean).length;

  if (viewMode === "archive") {
    return (
      <CommitteeArchivePage
        onNavigate={(page: string) => {
          if (page === "committee-overview") {
            setViewMode("list");
          }
        }}
      />
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.pageTitleBlock}>
          <div className="flex items-center gap-3">
            <div className={styles.pageTitleIcon}>
              <Briefcase className="w-6 h-6 text-primary" />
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
          <button className={styles.reportBtn}>
            <BarChart3 className="w-4 h-4" />
            View Reports
          </button>
          <button
            className={styles.createBtn}
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Create New Project
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        {/* Active Projects */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#dcfce7" }}
            >
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <span
              className={styles.trendBadge}
              style={{ background: "#dcfce7", color: "#16a34a" }}
            >
              Currently Running
            </span>
          </div>
          <p className={styles.statLabel}>Active Projects</p>
          <p className={styles.statValue}>{stats.activeProjects}</p>
        </div>

        {/* Committees This Year */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#EEF4FF" }}
            >
              <Briefcase className="w-5 h-5 text-primary" />
            </div>
            <span
              className={styles.trendBadge}
              style={{ background: "#EEF4FF", color: "#009AF4" }}
            >
              {new Date().getFullYear()}
            </span>
          </div>
          <p className={styles.statLabel}>Committees This Year</p>
          <p className={styles.statValue}>{stats.currentYearCommittees}</p>
        </div>

        {/* Total Committee Members */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#eff6ff" }}
            >
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <span
              className={styles.trendBadge}
              style={{ background: "#eff6ff", color: "#2563eb" }}
            >
              Active Members
            </span>
          </div>
          <p className={styles.statLabel}>Total Committee Members</p>
          <p className={styles.statValue}>{stats.totalCommitteeMembers}</p>
        </div>

        {/* Archived Projects */}
        <div
          className={styles.statCard}
          onClick={() => setViewMode("archive")}
        >
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#f3f4f6" }}
            >
              <Archive className="w-5 h-5 text-gray-600" />
            </div>
            <span
              className={styles.trendBadge}
              style={{ background: "#f3f4f6", color: "#6b7280" }}
            >
              View Archive →
            </span>
          </div>
          <p className={styles.statLabel}>Archived Projects</p>
          <p className={styles.statValue}>{stats.archivedProjects}</p>
        </div>
      </div>

      {/* Main Content Card */}
      <div className={styles.mainCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>
            <Briefcase className="w-5 h-5 text-primary" />
            Project List
          </h2>
        </div>

        <div className={styles.cardContent}>
          {/* Filters */}
          <div className={styles.filterSection}>
            <div className={styles.filterRow}>
              {/* Year Selector */}
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Filter by Year</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className={styles.yearSelect}
                >
                  <option value="all">All Years</option>
                  {availableYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className={styles.searchWrapper}>
                <Search className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search by project name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>

              {/* Buttons */}
              <div className={styles.buttonGroup}>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={styles.filterBtn}
                >
                  <Filter className="w-4 h-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className={styles.filterBadge}>{activeFilterCount}</span>
                  )}
                </button>
                <button className={styles.exportBtn}>
                  <FileDown className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className={styles.filtersPanel}>
                <div className={styles.filtersGrid}>
                  <div>
                    <label className={styles.filterLabel}>Project Type</label>
                    <select
                      value={typeFilter}
                      onChange={(e) =>
                        setTypeFilter(e.target.value as typeof typeFilter)
                      }
                      className={styles.filterSelect}
                    >
                      <option value="all">All Types</option>
                      <option value="Evangelism">Evangelism</option>
                      <option value="Worship">Worship</option>
                      <option value="Education">Education</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Welfare">Welfare</option>
                      <option value="Youth">Youth</option>
                      <option value="General">General</option>
                      <option value="Program">Program</option>
                      <option value="Event">Event</option>
                      <option value="Construction">Construction</option>
                      <option value="Outreach">Outreach</option>
                    </select>
                  </div>

                  <div>
                    <label className={styles.filterLabel}>Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value as typeof statusFilter)
                      }
                      className={styles.filterSelect}
                    >
                      <option value="all">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="Planned">Planned</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Table */}
          <CommitteesTable
            projects={projects}
            isLoading={isLoading}
            openMenuId={openMenuId}
            onOpenMenu={setOpenMenuId}
            onViewDetails={handleViewDetails}
            onEditProject={(project) => {
              setSelectedProject(project);
              setIsEditModalOpen(true);
            }}
            onDeleteProject={handleDeleteProject}
            onMarkCompleted={(id) => {
              const project = projects.find((p) => p.id === id);
              if (project) {
                updateProject({
                  id,
                  data: { ...project, status: "Completed", progress: 100 },
                });
              }
            }}
            onReactivate={(id) => {
              const project = projects.find((p) => p.id === id);
              if (project) {
                updateProject({ id, data: { ...project, status: "Active" } });
              }
            }}
          />

          {/* Empty State */}
          {!isLoading && projects.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <Briefcase className="w-8 h-8" />
              </div>
              <h3 className={styles.emptyTitle}>No projects found</h3>
              <p className={styles.emptyDesc}>
                {searchQuery || typeFilter !== "all" || statusFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "Create your first committee project to get started"}
              </p>
              <button
                className={styles.createBtn}
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Create New Project
              </button>
            </div>
          )}

          {/* Results Count */}
          {!isLoading && projects.length > 0 && (
            <div className={styles.resultsCount}>
              <p className={styles.resultsText}>
                Showing{" "}
                <span className={styles.resultsBold}>{projects.length}</span> of{" "}
                <span className={styles.resultsBold}>{projects.length}</span>{" "}
                projects
              </p>
              <div className={styles.statsSummary}>
                <span className={styles.statSummaryItem}>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className={styles.resultsBold}>
                    {projects.filter((p) => p.status === "Active").length}
                  </span>{" "}
                  Active
                </span>
                <span className={styles.statSummaryItem}>
                  <Archive className="w-4 h-4 text-gray-600" />
                  <span className={styles.resultsBold}>
                    {projects.filter((p) => p.status === "Completed").length}
                  </span>{" "}
                  Completed
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSaveProject}
      />

      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditProject}
        onDelete={handleDeleteProject}
        project={selectedProject}
      />
    </div>
  );
}