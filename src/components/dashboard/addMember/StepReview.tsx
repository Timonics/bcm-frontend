"use client";

/**
 * StepReview.tsx
 *
 * Step 4 of the Add Member form — Review & Submit.
 * Shows a summary of all data entered across steps 1-3.
 * Each section has an Edit button that jumps back to that step.
 *
 * Sections:
 * 1. Personal Information (from step 1)
 * 2. Church Information (from step 2)
 * 3. Academics & Work (from step 3)
 *
 * At the bottom: info banner reminding admin to verify
 * before submitting.
 */

import { User, Church, Briefcase, Info } from "lucide-react";
import type { AddMemberFormState, StepNumber } from "@/types/addMember.types";
import styles from "@/styles/addMember.module.css";

interface StepReviewProps {
  formData: AddMemberFormState;
  /** Called when Edit button is clicked — jumps to that step */
  onEdit: (step: StepNumber) => void;
}

/**
 * ReviewField
 * Single label + value row inside a review section.
 * Shows "N/A" in muted style when value is empty.
 */
function ReviewField({
  label,
  value,
}: {
  label: string;
  value: string | undefined | null;
}) {
  const isEmpty = !value || value.trim() === "";

  return (
    <div className={styles.reviewField}>
      <span className={styles.reviewFieldLabel}>{label}</span>
      <span
        className={`${styles.reviewFieldValue} ${
          isEmpty ? styles.reviewFieldEmpty : ""
        }`}
      >
        {isEmpty ? "N/A" : value}
      </span>
    </div>
  );
}

/**
 * ReviewPillList
 * Renders an array of values as blue pill tags.
 * Shows "None selected" when array is empty.
 */
function ReviewPillList({ values }: { values: string[] }) {
  if (!values || values.length === 0) {
    return (
      <span className={`${styles.reviewFieldValue} ${styles.reviewFieldEmpty}`}>
        None selected
      </span>
    );
  }

  return (
    <div className={styles.reviewPills}>
      {values.map((v) => (
        <span key={v} className={styles.reviewPill}>
          {v}
        </span>
      ))}
    </div>
  );
}

export default function StepReview({ formData, onEdit }: StepReviewProps) {
  const { step1, step2, step3 } = formData;

  return (
    <div className={styles.formCard}>
      {/** Section heading */}
      <h2 className={styles.sectionTitle}>Review & Submit</h2>
      <p className={styles.sectionSubtitle}>
        Please review all information before submitting
      </p>

      {/**
       * ===== SECTION 1 — PERSONAL INFORMATION =====
       * Summary of all step 1 bio data fields.
       * Edit button jumps back to step 1.
       */}
      <div className={styles.reviewSection}>
        {/** Section header — icon + title + edit button */}
        <div className={styles.reviewSectionHeader}>
          <h3 className={styles.reviewSectionTitle}>
            <User className={styles.reviewSectionIcon} aria-hidden="true" />
            Personal Information
          </h3>
          <button
            onClick={() => onEdit(1)}
            className={styles.reviewEditBtn}
            aria-label="Edit personal information"
          >
            Edit
          </button>
        </div>

        {/**
         * Personal info fields — 2 column grid
         */}
        <div className={styles.reviewGrid}>
          <ReviewField
            label="Full Name"
            value={
              [step1.firstName, step1.middleName, step1.surname]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          <ReviewField label="Email" value={step1.email} />
          <ReviewField label="Phone" value={step1.phone} />
          <ReviewField label="Gender" value={step1.gender} />
          <ReviewField label="Date of Birth" value={step1.dateOfBirth} />
          <ReviewField
            label="Age"
            value={step1.age ? `${step1.age} years` : undefined}
          />
          <ReviewField label="Marital Status" value={step1.maritalStatus} />
          <ReviewField label="Country" value={step1.country} />
          <ReviewField label="State of Origin" value={step1.stateOfOrigin} />
          <ReviewField label="City" value={step1.city} />
          <ReviewField
            label="Residential State"
            value={step1.residentialState}
          />
          <ReviewField label="LGA" value={step1.lga} />
        </div>

        {/**
         * Address spans full width below the grid
         */}
        {step1.address && (
          <div style={{ marginTop: 16 }}>
            <ReviewField label="Address" value={step1.address} />
          </div>
        )}
      </div>

      {/**
       * ===== SECTION 2 — CHURCH INFORMATION =====
       * Summary of all step 2 church data fields.
       * Edit button jumps back to step 2.
       */}
      <div className={styles.reviewSection}>
        <div className={styles.reviewSectionHeader}>
          <h3 className={styles.reviewSectionTitle}>
            <Church className={styles.reviewSectionIcon} aria-hidden="true" />
            Church Information
          </h3>
          <button
            onClick={() => onEdit(2)}
            className={styles.reviewEditBtn}
            aria-label="Edit church information"
          >
            Edit
          </button>
        </div>

        <div className={styles.reviewGrid}>
          {/**
           * Member Status — pill list (multi-select)
           */}
          <div className={styles.reviewField}>
            <span className={styles.reviewFieldLabel}>Member Status</span>
            <ReviewPillList values={step2.memberStatus} />
          </div>

          {/**
           * Baptism Status — single value
           */}
          <ReviewField label="Baptism Status" value={step2.baptismStatus} />

          {/**
           * Baptism details — only show if baptized
           */}
          {step2.baptismStatus === "Baptized" && (
            <>
              <ReviewField
                label="Baptism Location"
                value={step2.baptismLocation}
              />
              <ReviewField label="Baptism Date" value={step2.baptismDate} />
            </>
          )}

          {/**
           * Present Band — single value
           */}
          <ReviewField
            label="Present Band"
            value={step2.presentBand || "Not Assigned"}
          />

          {/**
           * Membership Path — single value
           */}
          <ReviewField label="Membership Path" value={step2.membershipPath} />
        </div>

        {/**
         * Units — pill list (multi-select)
         * Spans full width below the grid
         */}
        <div style={{ marginTop: 16 }}>
          <div className={styles.reviewField}>
            <span className={styles.reviewFieldLabel}>Units</span>
            <ReviewPillList values={step2.units} />
          </div>
        </div>
      </div>

      {/**
       * ===== SECTION 3 — ACADEMICS & WORK =====
       * Summary of all step 3 academic/employment fields.
       * Edit button jumps back to step 3.
       */}
      <div className={styles.reviewSection}>
        <div className={styles.reviewSectionHeader}>
          <h3 className={styles.reviewSectionTitle}>
            <Briefcase
              className={styles.reviewSectionIcon}
              aria-hidden="true"
            />
            Academic & Work Information
          </h3>
          <button
            onClick={() => onEdit(3)}
            className={styles.reviewEditBtn}
            aria-label="Edit academic and work information"
          >
            Edit
          </button>
        </div>

        <div className={styles.reviewGrid}>
          <ReviewField label="Institution" value={step3.institution} />
          <ReviewField label="Course" value={step3.course} />
          <ReviewField label="Qualification" value={step3.qualification} />
          <ReviewField label="Place of Work" value={step3.placeOfWork} />
          <ReviewField label="Office Address" value={step3.officeAddress} />
        </div>
      </div>

      {/**
       * VERIFY BANNER
       * Reminds admin to verify info before submitting.
       * Once submitted, member is added to the system.
       */}
      <div className={styles.verifyBanner}>
        <Info className={styles.verifyBannerIcon} aria-hidden="true" />
        <div className={styles.verifyBannerContent}>
          <p className={styles.verifyBannerTitle}>
            Please verify all information
          </p>
          <p className={styles.verifyBannerDesc}>
            Once submitted, this member will be added to the system. You can
            edit their details later from their profile page.
          </p>
        </div>
      </div>
    </div>
  );
}
