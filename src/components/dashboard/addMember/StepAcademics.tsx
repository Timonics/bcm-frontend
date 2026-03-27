"use client";

/**
 * StepAcademics.tsx
 *
 * Step 3 of the Add Member form.
 * Contains two sub-sections:
 * 1. Educational Background — institution, course,
 *    qualification, start date, end date
 * 2. Employment Information — place of work, office address
 *
 * All fields in this step are OPTIONAL.
 * An info banner at the top communicates this clearly.
 *
 * Uses floating label inputs (border-bottom only)
 * for text fields and native selects for dropdowns.
 *
 * CRITICAL: All input font-sizes 16px minimum
 * to prevent iOS auto-zoom on focus.
 */

import { Info } from "lucide-react";
import type { AcademicsForm } from "@/types/addMember.types";
import styles from "@/styles/addMember.module.css";

interface StepAcademicsProps {
  data: AcademicsForm;
  errors: Record<string, string>;
  onChange: (field: keyof AcademicsForm, value: string) => void;
}

/**
 * FloatingInput
 * Reusable floating label input — border-bottom only.
 * Label slides up when input is focused or has a value.
 * Defined locally to keep this file self-contained.
 */
interface FloatingInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
}

function FloatingInput({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = false,
  error,
  autoComplete,
}: FloatingInputProps) {
  const isFilled = value.length > 0;

  return (
    <div className={styles.fieldWrapper}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder=" "
        autoComplete={autoComplete}
        className={`
          ${styles.floatingInput}
          ${error ? styles.floatingInputError : ""}
        `}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <label
        htmlFor={id}
        className={`
          ${styles.floatingLabel}
          ${isFilled ? styles.floatingLabelUp : ""}
          ${error ? styles.floatingLabelError : ""}
        `}
      >
        {label}
        {required && (
          <span className={styles.requiredMark} aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {error && (
        <span id={`${id}-error`} className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function StepAcademics({
  data,
  errors,
  onChange,
}: StepAcademicsProps) {
  return (
    <div className={styles.formCard}>
      {/** Section heading */}
      <h2 className={styles.sectionTitle}>Academic & Work Information</h2>
      <p className={styles.sectionSubtitle}>
        Add education and employment details (optional)
      </p>

      {/**
       * INFO BANNER
       * Communicates that all fields in this step
       * are optional — can be filled later.
       */}
      <div className={styles.infoBanner}>
        <Info className={styles.infoBannerIcon} aria-hidden="true" />
        <p className={styles.infoBannerText}>
          All fields in this section are optional. You can skip this step and
          add these details later from the member&apos;s profile.
        </p>
      </div>

      {/** ===== EDUCATIONAL BACKGROUND ===== */}
      <h3 className={styles.subSectionTitle}>Educational Background</h3>

      {/**
       * ROW 1 — Institution, Course
       * Two columns
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="institution"
          label="Institution"
          value={data.institution}
          onChange={(e) => onChange("institution", e.target.value)}
          autoComplete="organization"
        />
        <FloatingInput
          id="course"
          label="Course of Study"
          value={data.course}
          onChange={(e) => onChange("course", e.target.value)}
        />
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 2 — Qualification, Start Date
       * Two columns — qualification is a select
       */}
      <div className={styles.formGrid2}>
        {/** Qualification dropdown */}
        <div className={styles.selectGroup}>
          <label htmlFor="qualification" className={styles.selectLabel}>
            Qualification
          </label>
          <select
            id="qualification"
            value={data.qualification}
            onChange={(e) =>
              onChange(
                "qualification",
                e.target.value as AcademicsForm["qualification"],
              )
            }
            className={styles.select}
            aria-label="Select qualification level"
          >
            <option value="">Select qualification</option>
            <option value="High School">High School</option>
            <option value="Diploma">Diploma</option>
            <option value="Bachelor's Degree">Bachelor&apos;s Degree</option>
            <option value="Master's Degree">Master&apos;s Degree</option>
            <option value="PhD">PhD</option>
          </select>
        </div>

        {/** Education Start Date */}
        <div className={styles.selectGroup}>
          <label htmlFor="eduStartDate" className={styles.selectLabel}>
            Start Date
          </label>
          <input
            id="eduStartDate"
            type="date"
            value={data.eduStartDate}
            onChange={(e) => onChange("eduStartDate", e.target.value)}
            className={styles.select}
            style={{ height: 48 }}
            aria-label="Education start date"
          />
        </div>
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 3 — End Date
       * Half width — left column only
       */}
      <div className={styles.formGrid2}>
        <div className={styles.selectGroup}>
          <label htmlFor="eduEndDate" className={styles.selectLabel}>
            End Date
          </label>
          <input
            id="eduEndDate"
            type="date"
            value={data.eduEndDate}
            onChange={(e) => onChange("eduEndDate", e.target.value)}
            className={styles.select}
            style={{ height: 48 }}
            aria-label="Education end date"
          />
        </div>

        {/** Empty spacer to maintain grid alignment */}
        <div />
      </div>

      {/** Divider between education and employment */}
      <div className={styles.sectionDivider} />

      {/** ===== EMPLOYMENT INFORMATION ===== */}
      <h3 className={styles.subSectionTitle}>Employment Information</h3>

      {/**
       * ROW 4 — Place of Work, Office Address
       * Two columns
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="placeOfWork"
          label="Place of Work"
          value={data.placeOfWork}
          onChange={(e) => onChange("placeOfWork", e.target.value)}
          autoComplete="organization"
        />
        <FloatingInput
          id="officeAddress"
          label="Office Address"
          value={data.officeAddress}
          onChange={(e) => onChange("officeAddress", e.target.value)}
          autoComplete="street-address"
        />
      </div>
    </div>
  );
}
