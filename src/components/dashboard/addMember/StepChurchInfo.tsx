"use client";

/**
 * StepChurchInfo.tsx
 *
 * Step 2 of the Add Member form.
 * Contains:
 * - Member Status (multi-select checkbox grid)
 * - Baptism Status (dropdown)
 * - Baptism Details (shown only when baptismStatus === "Baptized")
 * - Present Band (dropdown — disabled until DOB + baptism filled)
 * - Units (multi-select checkbox grid)
 * - Membership Path (dropdown)
 *
 * Band conditional logic:
 * Band is DISABLED and shows orange warning when EITHER
 * dateOfBirth (from step 1) OR baptismStatus is empty.
 * Band ENABLES only when BOTH are filled.
 */

import { AlertCircle } from "lucide-react";
import type {
  ChurchInfoForm,
  BioDataForm,
} from "@/types/addMember.types";
import styles from "@/styles/addMember.module.css";

interface StepChurchInfoProps {
  /** Step 2 form data */
  data: ChurchInfoForm;
  /** Step 1 data — needed to check if dateOfBirth is filled */
  step1Data: BioDataForm;
  /** Validation errors */
  errors: Record<string, string>;
  /** Field update handler */
  onChange: (
    field: keyof ChurchInfoForm,
    value: ChurchInfoForm[keyof ChurchInfoForm]
  ) => void;
}

/**
 * MEMBER_STATUS_OPTIONS
 * Checkbox grid options for member status.
 * A member can have multiple statuses simultaneously.
 */
const MEMBER_STATUS_OPTIONS = [
  "Active",
  "Pre Youth",
  "Baptized",
  "ETS",
] as const;

/**
 * UNITS_OPTIONS
 * Checkbox grid options for units/departments.
 * A member can belong to multiple units.
 */
const UNITS_OPTIONS = [
  "Music Ministry",
  "Media Team",
  "Ushering",
  "Teaching",
  "Protocol",
  "First Aid",
] as const;

/**
 * BAND_OPTIONS
 * Available bands for the present band dropdown.
 */
const BAND_OPTIONS = [
  "Choir Band",
  "Youth Band",
  "Men's Band",
  "Women's Band",
  "Children's Band",
] as const;

export default function StepChurchInfo({
  data,
  step1Data,
  errors,
  onChange,
}: StepChurchInfoProps) {

  /**
   * isBandEnabled
   * Band dropdown only enabled when BOTH
   * dateOfBirth AND baptismStatus are filled.
   */
  const isBandEnabled =
    !!step1Data.dateOfBirth && !!data.baptismStatus;

  /**
   * handleMemberStatusToggle
   * Adds or removes a status from the memberStatus array.
   */
  const handleMemberStatusToggle = (
    status: (typeof MEMBER_STATUS_OPTIONS)[number]
  ) => {
    const current = data.memberStatus;
    const updated = current.includes(status)
      ? current.filter((s) => s !== status)
      : [...current, status];
    onChange("memberStatus", updated);
  };

  /**
   * handleUnitToggle
   * Adds or removes a unit from the units array.
   */
  const handleUnitToggle = (
    unit: (typeof UNITS_OPTIONS)[number]
  ) => {
    const current = data.units;
    const updated = current.includes(unit)
      ? current.filter((u) => u !== unit)
      : [...current, unit];
    onChange("units", updated);
  };

  /**
   * handleBaptismStatusChange
   * When baptism status changes, clear baptism details
   * if status is no longer "Baptized".
   * Also clear band selection since band eligibility changes.
   */
  const handleBaptismStatusChange = (
    value: ChurchInfoForm["baptismStatus"]
  ) => {
    onChange("baptismStatus", value);

    /** Clear baptism details if not baptized */
    if (value !== "Baptized") {
      onChange("baptismLocation", "");
      onChange("baptismDate", "");
    }

    /**
     * Clear band when baptism status changes
     * since band eligibility depends on it.
     */
    onChange("presentBand", "");
  };

  return (
    <div className={styles.formCard}>

      {/** Section heading */}
      <h2 className={styles.sectionTitle}>Church Information</h2>
      <p className={styles.sectionSubtitle}>
        Provide church-related details and memberships
      </p>

      {/** ===== MEMBER STATUS ===== */}
      <div style={{ marginBottom: 28 }}>
        <p className={styles.subSectionTitle}>
          Member Status{" "}
          <span className={styles.requiredMark} aria-hidden="true">*</span>
        </p>

        {/**
         * MEMBER STATUS CHECKBOX GRID
         * 4 options in a row on desktop, 2 on mobile.
         * Each option is a clickable card.
         */}
        <div className={styles.checkboxGrid}>
          {MEMBER_STATUS_OPTIONS.map((status) => {
            const isSelected = data.memberStatus.includes(status);
            return (
              <label
                key={status}
                className={`${styles.checkboxCard} ${
                  isSelected ? styles.checkboxCardSelected : ""
                }`}
                htmlFor={`status-${status}`}
              >
                <input
                  id={`status-${status}`}
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleMemberStatusToggle(status)}
                  className={styles.checkboxInput}
                  aria-label={status}
                />
                <span className={styles.checkboxLabel}>{status}</span>
              </label>
            );
          })}
        </div>

        {/** Validation error for member status */}
        {errors.memberStatus && (
          <span className={styles.fieldError} role="alert">
            {errors.memberStatus}
          </span>
        )}
      </div>

      {/** ===== BAPTISM STATUS ===== */}
      <div style={{ marginBottom: 24 }}>
        <div className={styles.selectGroup}>
          <label
            htmlFor="baptismStatus"
            className={`${styles.selectLabel} ${styles.selectLabelRequired}`}
          >
            Baptism Status
          </label>
          <select
            id="baptismStatus"
            value={data.baptismStatus}
            onChange={(e) =>
              handleBaptismStatusChange(
                e.target.value as ChurchInfoForm["baptismStatus"]
              )
            }
            className={`${styles.select} ${
              errors.baptismStatus ? styles.selectError : ""
            }`}
            aria-required="true"
            aria-invalid={!!errors.baptismStatus}
          >
            <option value="">Select baptism status</option>
            <option value="Baptized">Baptized</option>
            <option value="Not Baptized">Not Baptized</option>
            <option value="Pending Baptism">Pending Baptism</option>
          </select>
          {errors.baptismStatus && (
            <span className={styles.fieldError} role="alert">
              {errors.baptismStatus}
            </span>
          )}
        </div>
      </div>

      {/**
       * BAPTISM DETAILS
       * Only shown when baptismStatus === "Baptized".
       * Contains Baptism Location and Baptism Date.
       */}
      {data.baptismStatus === "Baptized" && (
        <div className={styles.baptismDetailsBox}>
          <div className={styles.formGrid2}>

            {/** Baptism Location */}
            <div className={styles.selectGroup}>
              <label
                htmlFor="baptismLocation"
                className={styles.selectLabel}
              >
                Baptism Location
              </label>
              <input
                id="baptismLocation"
                type="text"
                value={data.baptismLocation}
                onChange={(e) =>
                  onChange("baptismLocation", e.target.value)
                }
                placeholder="Enter baptism location"
                className={styles.select}
                style={{ height: 48 }}
                aria-label="Baptism location"
              />
            </div>

            {/** Baptism Date */}
            <div className={styles.selectGroup}>
              <label
                htmlFor="baptismDate"
                className={styles.selectLabel}
              >
                Baptism Date
              </label>
              <input
                id="baptismDate"
                type="date"
                value={data.baptismDate}
                onChange={(e) =>
                  onChange("baptismDate", e.target.value)
                }
                className={styles.select}
                style={{ height: 48 }}
                aria-label="Baptism date"
              />
            </div>

          </div>
        </div>
      )}

      <div style={{ marginTop: 28 }} />

      {/** ===== PRESENT BAND ===== */}
      <div style={{ marginBottom: 28 }}>
        <p className={styles.subSectionTitle}>Present Band</p>

        {/**
         * BAND DISABLED BANNER
         * Shown when band selection is locked.
         * Disappears once both DOB and baptism status are filled.
         */}
        {!isBandEnabled && (
          <div className={styles.bandDisabledBanner}>
            <AlertCircle
              className={styles.bandDisabledIcon}
              aria-hidden="true"
            />
            <div>
              <p className={styles.bandDisabledTitle}>
                Band selection is currently disabled
              </p>
              <p className={styles.bandDisabledDesc}>
                Please enter date of birth and baptism status to
                enable band selection
              </p>
            </div>
          </div>
        )}

        {/**
         * BAND DROPDOWN
         * Disabled when isBandEnabled is false.
         * Grayed out style applied via selectDisabled class.
         */}
        <select
          id="presentBand"
          value={data.presentBand}
          onChange={(e) =>
            onChange(
              "presentBand",
              e.target.value as ChurchInfoForm["presentBand"]
            )
          }
          disabled={!isBandEnabled}
          className={`${styles.select} ${
            !isBandEnabled ? styles.selectDisabled : ""
          }`}
          aria-label="Select present band"
          aria-disabled={!isBandEnabled}
        >
          <option value="">Select band</option>
          {BAND_OPTIONS.map((band) => (
            <option key={band} value={band}>
              {band}
            </option>
          ))}
        </select>
      </div>

      {/** ===== UNITS ===== */}
      <div style={{ marginBottom: 28 }}>
        <p className={styles.subSectionTitle}>Units</p>

        {/**
         * UNITS CHECKBOX GRID
         * 3 options per row on desktop, 2 on mobile.
         * Member can belong to multiple units.
         */}
        <div className={styles.checkboxGrid3}>
          {UNITS_OPTIONS.map((unit) => {
            const isSelected = data.units.includes(unit);
            return (
              <label
                key={unit}
                className={`${styles.checkboxCard} ${
                  isSelected ? styles.checkboxCardSelected : ""
                }`}
                htmlFor={`unit-${unit}`}
              >
                <input
                  id={`unit-${unit}`}
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleUnitToggle(unit)}
                  className={styles.checkboxInput}
                  aria-label={unit}
                />
                <span className={styles.checkboxLabel}>{unit}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/** ===== MEMBERSHIP PATH ===== */}
      <div className={styles.selectGroup}>
        <label
          htmlFor="membershipPath"
          className={styles.selectLabel}
        >
          Membership Path
        </label>
        <select
          id="membershipPath"
          value={data.membershipPath}
          onChange={(e) =>
            onChange(
              "membershipPath",
              e.target.value as ChurchInfoForm["membershipPath"]
            )
          }
          className={styles.select}
          aria-label="Select membership path"
        >
          <option value="">Select membership path</option>
          <option value="Transfer">Transfer</option>
          <option value="New Convert">New Convert</option>
          <option value="Birth">Birth</option>
          <option value="Marriage">Marriage</option>
        </select>
      </div>

    </div>
  );
}