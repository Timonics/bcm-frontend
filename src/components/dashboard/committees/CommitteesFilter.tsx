"use client";

/**
 * CommitteesFilter.tsx
 *
 * Filter bar for the Committees page.
 * Includes search input, filter toggle, and dropdowns for:
 * - Year
 * - Status
 * - Project Type
 */

import { useState } from "react";
import { Search, Filter, X } from "lucide-react";
import type {
  ProjectFilters,
  ProjectStatus,
  ProjectType,
} from "@/types/committees.types";
import styles from "@/styles/committees.module.css";

interface CommitteesFilterProps {
  filters: ProjectFilters;
  onFiltersChange: (filters: Partial<ProjectFilters>) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

const AVAILABLE_YEARS = ["2025", "2024", "2023", "2022", "2021"];
const STATUS_OPTIONS: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Planned", label: "Planned" },
  { value: "Completed", label: "Completed" },
];
const TYPE_OPTIONS: { value: ProjectType | "all"; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "Evangelism", label: "Evangelism" },
  { value: "Worship", label: "Worship" },
  { value: "Education", label: "Education" },
  { value: "Infrastructure", label: "Infrastructure" },
  { value: "Welfare", label: "Welfare" },
  { value: "Youth", label: "Youth" },
  { value: "General", label: "General" },
  { value: "Program", label: "Program" },
  { value: "Event", label: "Event" },
  { value: "Construction", label: "Construction" },
  { value: "Outreach", label: "Outreach" },
];

export default function CommitteesFilter({
  filters,
  onFiltersChange,
  onClearFilters,
  activeFilterCount,
}: CommitteesFilterProps) {
  const [showFilters, setShowFilters] = useState(false);

  const getFilterValue = (
    key: keyof ProjectFilters,
    defaultValue: string = "all",
  ) => {
    return filters[key] || defaultValue;
  };

  const activePills: { key: string; label: string; value: string }[] = [];

  if (filters.search) {
    activePills.push({ key: "search", label: "Search", value: filters.search });
  }
  if (filters.year && filters.year !== "all") {
    activePills.push({ key: "year", label: "Year", value: filters.year });
  }
  if (filters.status && filters.status !== "all") {
    activePills.push({ key: "status", label: "Status", value: filters.status });
  }
  if (filters.projectType && filters.projectType !== "all") {
    activePills.push({
      key: "projectType",
      label: "Type",
      value: filters.projectType,
    });
  }

  const removePill = (key: string) => {
    if (key === "search") {
      onFiltersChange({ search: "" });
    } else if (key === "year") {
      onFiltersChange({ year: "all" });
    } else if (key === "status") {
      onFiltersChange({ status: "all" });
    } else if (key === "projectType") {
      onFiltersChange({ projectType: "all" });
    }
  };

  return (
    <div className={styles.filterCard}>
      <div className={styles.filterTopRow}>
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by project name or description..."
            value={filters.search || ""}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterBtnGroup}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={styles.filtersBtn}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className={styles.filterBadge}>{activeFilterCount}</span>
            )}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className={styles.filterDropdowns}>
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Year</label>
            <select
              value={getFilterValue("year")}
              onChange={(e) => onFiltersChange({ year: e.target.value })}
              className={`${styles.dropdown} ${
                filters.year && filters.year !== "all"
                  ? styles.dropdownActive
                  : ""
              }`}
            >
              <option value="all">All Years</option>
              {AVAILABLE_YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Status</label>
            <select
              value={getFilterValue("status")}
              onChange={(e) =>
                onFiltersChange({
                  status: e.target.value as ProjectStatus | "all",
                })
              }
              className={`${styles.dropdown} ${
                filters.status && filters.status !== "all"
                  ? styles.dropdownActive
                  : ""
              }`}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Project Type</label>
            <select
              value={getFilterValue("projectType")}
              onChange={(e) =>
                onFiltersChange({
                  projectType: e.target.value as ProjectType | "all",
                })
              }
              className={`${styles.dropdown} ${
                filters.projectType && filters.projectType !== "all"
                  ? styles.dropdownActive
                  : ""
              }`}
            >
              {TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {activePills.length > 0 && (
        <div className={styles.activePills}>
          {activePills.map((pill) => (
            <div key={pill.key} className={styles.filterPill}>
              {pill.label}: {pill.value}
              <button
                onClick={() => removePill(pill.key)}
                className={styles.pillRemove}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button onClick={onClearFilters} className={styles.clearAllBtn}>
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
