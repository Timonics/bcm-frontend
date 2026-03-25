"use client";

/**
 * MembersFilter.tsx
 *
 * Filter card for the Members page.
 * Contains:
 * - Search input
 * - Filters toggle + Export button
 * - 5 filter dropdowns (Gender, Band, Unit, Class, Status)
 * - Active filter pills with remove buttons
 * - Clear all filters button
 *
 * Filter state is managed by useMembers hook in the parent.
 */

import { useState } from "react";
import { Search, Filter, Download, X } from "lucide-react";
import type { MemberFilters, Gender, Band, Unit, MemberClass, MemberStatus } from "@/types/members.types";
import styles from "@/styles/members.module.css";

interface MembersFilterProps {
  filters: MemberFilters;
  onFiltersChange: (filters: MemberFilters) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

/**
 * FILTER OPTIONS
 * Dropdown options for each filter field.
 * Matches the requirements exactly.
 */
const GENDER_OPTIONS: { label: string; value: Gender | "" }[] = [
  { label: "All Gender", value: "" },
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
];

const BAND_OPTIONS: { label: string; value: Band | "" }[] = [
  { label: "All Bands", value: "" },
  { label: "Choir Band", value: "Choir Band" },
  { label: "Youth Band", value: "Youth Band" },
  { label: "Children's Band", value: "Children's Band" },
  { label: "Men's Band", value: "Men's Band" },
  { label: "Women's Band", value: "Women's Band" },
];

const UNIT_OPTIONS: { label: string; value: Unit | "" }[] = [
  { label: "All Units", value: "" },
  { label: "Music Ministry", value: "Music Ministry" },
  { label: "Media Team", value: "Media Team" },
  { label: "Ushering", value: "Ushering" },
  { label: "Teaching", value: "Teaching" },
  { label: "Protocol", value: "Protocol" },
];

const CLASS_OPTIONS: { label: string; value: MemberClass | "" }[] = [
  { label: "All Classes", value: "" },
  { label: "Foundation", value: "Foundation" },
  { label: "Leadership", value: "Leadership" },
  { label: "Discipleship", value: "Discipleship" },
  { label: "Evangelism", value: "Evangelism" },
];

const STATUS_OPTIONS: { label: string; value: MemberStatus | "" }[] = [
  { label: "All Status", value: "" },
  { label: "Active", value: "Active" },
  { label: "Suspended", value: "Suspended" },
  { label: "Baptism", value: "Baptism" },
  { label: "Pre Youth", value: "Pre Youth" },
];

export default function MembersFilter({
  filters,
  onFiltersChange,
  onClearFilters,
  activeFilterCount,
}: MembersFilterProps) {
  /**
   * showDropdowns — toggles the filter dropdowns row.
   * Defaults to true so filters are visible.
   */
  const [showDropdowns, setShowDropdowns] = useState(true);

  /**
   * handleDropdownChange
   * Updates a single filter field and triggers re-fetch.
   */
  const handleDropdownChange = (
    key: keyof MemberFilters,
    value: string
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  /**
   * removePill
   * Clears a single specific filter field.
   */
  const removePill = (key: keyof MemberFilters) => {
    onFiltersChange({ ...filters, [key]: "" });
  };

  /**
   * getActivePills
   * Returns array of active filter labels for pill display.
   * Excludes search (shown in input itself).
   */
  const getActivePills = () => {
    const pills: { key: keyof MemberFilters; label: string }[] = [];

    if (filters.gender) pills.push({ key: "gender", label: filters.gender });
    if (filters.band) pills.push({ key: "band", label: filters.band });
    if (filters.unit) pills.push({ key: "unit", label: filters.unit });
    if (filters.memberClass) pills.push({ key: "memberClass", label: filters.memberClass });
    if (filters.status) pills.push({ key: "status", label: filters.status });

    return pills;
  };

  const activePills = getActivePills();

  return (
    <div className={styles.filterCard}>

      {/**
       * TOP ROW
       * Search input + Filters toggle + Export button
       */}
      <div className={styles.filterTopRow}>

        {/** Search input */}
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by name, ID, band, or unit..."
            value={filters.search}
            onChange={(e) =>
              handleDropdownChange("search", e.target.value)
            }
            className={styles.searchInput}
            aria-label="Search members"
          />
        </div>

        {/** Right side buttons */}
        <div className={styles.filterBtnGroup}>

          {/**
           * FILTERS TOGGLE BUTTON
           * Shows/hides the dropdowns row.
           * Badge shows count of active filters.
           */}
          <button
            onClick={() => setShowDropdowns((prev) => !prev)}
            className={styles.filtersBtn}
            aria-label={`Toggle filters — ${activeFilterCount} active`}
            aria-expanded={showDropdowns}
          >
            <Filter width={16} height={16} aria-hidden="true" />
            Filters
            {/**  Active filter badge */}
            {activeFilterCount > 0 && (
              <span className={styles.filterBadge}>
                {activeFilterCount}
              </span>
            )}
          </button>

          {/**
           * EXPORT BUTTON
           * TODO: Wire up export functionality when ready.
           */}
          <button
            className={styles.exportBtn}
            aria-label="Export members data"
          >
            <Download width={16} height={16} aria-hidden="true" />
            Export
          </button>

        </div>
      </div>

      {/**
       * FILTER DROPDOWNS
       * Only visible when showDropdowns is true.
       * 5 columns on desktop, responsive on mobile.
       */}
      {showDropdowns && (
        <div className={styles.filterDropdowns}>

          {/** GENDER DROPDOWN */}
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Gender</label>
            <select
              value={filters.gender}
              onChange={(e) => handleDropdownChange("gender", e.target.value)}
              className={`${styles.dropdown} ${filters.gender ? styles.dropdownActive : ""}`}
              aria-label="Filter by gender"
            >
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/** BAND DROPDOWN */}
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Band</label>
            <select
              value={filters.band}
              onChange={(e) => handleDropdownChange("band", e.target.value)}
              className={`${styles.dropdown} ${filters.band ? styles.dropdownActive : ""}`}
              aria-label="Filter by band"
            >
              {BAND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/** UNIT DROPDOWN */}
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Unit</label>
            <select
              value={filters.unit}
              onChange={(e) => handleDropdownChange("unit", e.target.value)}
              className={`${styles.dropdown} ${filters.unit ? styles.dropdownActive : ""}`}
              aria-label="Filter by unit"
            >
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/** CLASS DROPDOWN */}
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Class</label>
            <select
              value={filters.memberClass}
              onChange={(e) => handleDropdownChange("memberClass", e.target.value)}
              className={`${styles.dropdown} ${filters.memberClass ? styles.dropdownActive : ""}`}
              aria-label="Filter by class"
            >
              {CLASS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/** STATUS DROPDOWN */}
          <div className={styles.dropdownGroup}>
            <label className={styles.dropdownLabel}>Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleDropdownChange("status", e.target.value)}
              className={`${styles.dropdown} ${filters.status ? styles.dropdownActive : ""}`}
              aria-label="Filter by status"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

        </div>
      )}

      {/**
       * ACTIVE FILTER PILLS
       * Only shown when at least one filter is active.
       * Each pill has an X to remove that specific filter.
       */}
      {activePills.length > 0 && (
        <div className={styles.activePills}>
          {activePills.map((pill) => (
            <span key={pill.key} className={styles.filterPill}>
              {pill.label}
              <button
                onClick={() => removePill(pill.key)}
                className={styles.pillRemove}
                aria-label={`Remove ${pill.label} filter`}
              >
                <X width={10} height={10} aria-hidden="true" />
              </button>
            </span>
          ))}

          {/** Clear all filters button */}
          <button
            onClick={onClearFilters}
            className={styles.clearAllBtn}
            aria-label="Clear all filters"
          >
            <X width={12} height={12} aria-hidden="true" />
            Clear all filters
          </button>
        </div>
      )}

    </div>
  );
}