"use client";

/**
 * MembersFilters.tsx
 *
 * Filter card for the Members page.
 *
 * Search + 5 dropdown filters (gender, band, unit, class batch, status).
 * Band / unit / class-batch dropdowns are populated from the live backend
 * (not hardcoded enums any more), so selecting one sends the real ID to
 * the API.
 *
 * Includes the Export CSV button wired to the backend's
 * /members/export/csv endpoint.
 */

import { Search, Filter, X, Download } from "lucide-react";
import type { MemberFilters, Gender, MemberStatus } from "@/types/members.types";
import { useMemberFilterOptions } from "@/hooks/useMemberFilters";
import { useExportMembers } from "@/hooks/useMembers";
import styles from "@/styles/members.module.css";

interface MembersFiltersProps {
  filters: MemberFilters;
  onFiltersChange: (filters: MemberFilters) => void;
  onClearFilters: () => void;
}

const GENDER_OPTIONS: { label: string; value: Gender | "" }[] = [
  { label: "All Genders", value: "" },
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
];

const STATUS_OPTIONS: { label: string; value: MemberStatus | "" }[] = [
  { label: "All Statuses", value: "" },
  { label: "Active", value: "Active" },
  { label: "Suspended", value: "Suspended" },
  { label: "Overgrown Band", value: "Overgrown Band" },
];

export default function MembersFilters({
  filters,
  onFiltersChange,
  onClearFilters,
}: MembersFiltersProps) {
  const { bandOptions, unitOptions, classBatchOptions } =
    useMemberFilterOptions();
  const { triggerExport } = useExportMembers();

  const setFilter = <K extends keyof MemberFilters>(
    key: K,
    value: MemberFilters[K],
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const removePill = (key: keyof MemberFilters) => {
    // Status and gender reset to "" — IDs reset to ""
    setFilter(key as keyof MemberFilters, "" as MemberFilters[keyof MemberFilters]);
  };

  // Helper to render a single active-filter pill, looking the label up
  // by id when the option list (bands/units/classes) doesn't contain it
  // (defensive in case the API returns stale options)
  const resolveLabel = (
    list: { id: string; label: string }[],
    id: string,
    fallback: string,
  ): string => list.find((o) => o.id === id)?.label ?? fallback;

  const pills: { key: keyof MemberFilters; label: string }[] = [];
  if (filters.gender) pills.push({ key: "gender", label: filters.gender });
  if (filters.status) pills.push({ key: "status", label: filters.status });
  if (filters.bandId)
    pills.push({
      key: "bandId",
      label: resolveLabel(bandOptions, filters.bandId, filters.bandId),
    });
  if (filters.unitId)
    pills.push({
      key: "unitId",
      label: resolveLabel(unitOptions, filters.unitId, filters.unitId),
    });
  if (filters.classBatchId)
    pills.push({
      key: "classBatchId",
      label: resolveLabel(
        classBatchOptions,
        filters.classBatchId,
        filters.classBatchId,
      ),
    });

  return (
    <div className={styles.filterCard}>
      <div className={styles.filterTopRow}>
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by name, ID, band, or unit..."
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            className={styles.searchInput}
            aria-label="Search members"
          />
        </div>

        <div className={styles.filterBtnGroup}>
          <button
            className={styles.exportBtn}
            aria-label="Export members to CSV"
            onClick={() => triggerExport(filters)}
          >
            <Download width={16} height={16} aria-hidden="true" />
            Export
          </button>
        </div>
      </div>

      <div className={styles.filterDropdowns}>
        <div className={styles.dropdownGroup}>
          <label className={styles.dropdownLabel}>Gender</label>
          <select
            value={filters.gender}
            onChange={(e) => setFilter("gender", e.target.value as Gender | "")}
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

        <div className={styles.dropdownGroup}>
          <label className={styles.dropdownLabel}>Band</label>
          <select
            value={filters.bandId}
            onChange={(e) => setFilter("bandId", e.target.value)}
            className={`${styles.dropdown} ${filters.bandId ? styles.dropdownActive : ""}`}
            aria-label="Filter by band"
          >
            <option value="">All Bands</option>
            {bandOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.dropdownGroup}>
          <label className={styles.dropdownLabel}>Unit</label>
          <select
            value={filters.unitId}
            onChange={(e) => setFilter("unitId", e.target.value)}
            className={`${styles.dropdown} ${filters.unitId ? styles.dropdownActive : ""}`}
            aria-label="Filter by unit"
          >
            <option value="">All Units</option>
            {unitOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.dropdownGroup}>
          <label className={styles.dropdownLabel}>Class</label>
          <select
            value={filters.classBatchId}
            onChange={(e) => setFilter("classBatchId", e.target.value)}
            className={`${styles.dropdown} ${filters.classBatchId ? styles.dropdownActive : ""}`}
            aria-label="Filter by class batch"
          >
            <option value="">All Classes</option>
            {classBatchOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.dropdownGroup}>
          <label className={styles.dropdownLabel}>Status</label>
          <select
            value={filters.status}
            onChange={(e) =>
              setFilter("status", e.target.value as MemberStatus | "")
            }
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

      {pills.length > 0 && (
        <div className={styles.activePills}>
          {pills.map((p) => (
            <span key={p.key} className={styles.filterPill}>
              {p.label}
              <button
                onClick={() => removePill(p.key)}
                className={styles.pillRemove}
                aria-label={`Remove ${p.label} filter`}
              >
                <X width={10} height={10} aria-hidden="true" />
              </button>
            </span>
          ))}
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
