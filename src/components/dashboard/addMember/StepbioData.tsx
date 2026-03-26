"use client";

/**
 * StepBioData.tsx
 *
 * Step 1 of the Add Member form.
 * Contains two sections:
 * 1. Personal Information — name, email, phone, gender, DOB, age, marital status
 * 2. Location Information — country, state of origin, residential state, city, LGA, address
 *
 * Uses floating label inputs (border-bottom only).
 * Age is auto-calculated from date of birth — read only.
 * All required fields marked with red asterisk.
 *
 * CRITICAL: All input font-sizes are 16px minimum
 * to prevent iOS auto-zoom on focus.
 */

import { useRef } from "react";
import type { BioDataForm } from "@/types/addMember.types";
import styles from "@/styles/addMember.module.css";

interface StepBioDataProps {
  data: BioDataForm;
  errors: Record<string, string>;
  onChange: (field: keyof BioDataForm, value: string) => void;
}

/**
 * FloatingInput
 * Reusable floating label input component.
 * Label slides up when input is focused or has a value.
 * Uses border-bottom only — no full border.
 */
interface FloatingInputProps {
  id: string;
  label: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  error?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
}

function FloatingInput({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = false,
  readOnly = false,
  placeholder = " ",
  error,
  inputMode,
  autoComplete,
}: FloatingInputProps) {
  /**
   * isFilled — true when input has a value.
   * Used to keep label floated up even when not focused.
   */
  const isFilled = value.length > 0;

  return (
    <div className={styles.fieldWrapper}>
      {/**
       * INPUT FIRST — label positioned absolute on top.
       * CSS sibling selector :focus + label and
       * :not(:placeholder-shown) + label handles float.
       * We also apply floatingLabelUp manually via isFilled
       * for the readonly auto-calculated age field.
       */}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className={`
          ${styles.floatingInput}
          ${readOnly ? styles.floatingInputReadonly : ""}
          ${error ? styles.floatingInputError : ""}
        `}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />

      {/**
       * FLOATING LABEL
       * Positioned absolute over the input.
       * Floats up when isFilled or input is focused (via CSS).
       */}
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

      {/** Error message below field */}
      {error && (
        <span id={`${id}-error`} className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function StepBioData({
  data,
  errors,
  onChange,
}: StepBioDataProps) {
  return (
    <div className={styles.formCard}>
      {/** ===== PERSONAL INFORMATION SECTION ===== */}
      <h2 className={styles.sectionTitle}>Personal Information</h2>
      <p className={styles.sectionSubtitle}>
        Enter the member&apos;s basic personal details
      </p>

      {/**
       * ROW 1 — First Name, Middle/Baptism Name, Surname
       * Three equal columns
       */}
      <div className={styles.formGrid3}>
        <FloatingInput
          id="firstName"
          label="First Name"
          value={data.firstName}
          onChange={(e) => onChange("firstName", e.target.value)}
          required
          error={errors.firstName}
          autoComplete="given-name"
        />
        <FloatingInput
          id="middleName"
          label="Middle / Baptism Name"
          value={data.middleName}
          onChange={(e) => onChange("middleName", e.target.value)}
          autoComplete="additional-name"
        />
        <FloatingInput
          id="surname"
          label="Surname"
          value={data.surname}
          onChange={(e) => onChange("surname", e.target.value)}
          required
          error={errors.surname}
          autoComplete="family-name"
        />
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 2 — Email Address, Phone Number
       * Two columns
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="email"
          label="Email Address"
          value={data.email}
          onChange={(e) => onChange("email", e.target.value)}
          type="email"
          required
          error={errors.email}
          inputMode="email"
          autoComplete="email"
        />
        <FloatingInput
          id="phone"
          label="Phone Number"
          value={data.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          type="tel"
          required
          error={errors.phone}
          inputMode="tel"
          autoComplete="tel"
          placeholder="+234 XXX XXX XXXX"
        />
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 3 — Gender, Date of Birth, Age (auto-calculated)
       * Three columns
       */}
      <div className={styles.formGrid3}>
        {/** Gender — native select */}
        <div className={styles.selectGroup}>
          <label
            htmlFor="gender"
            className={`${styles.selectLabel} ${styles.selectLabelRequired}`}
          >
            Gender
          </label>
          <select
            id="gender"
            value={data.gender}
            onChange={(e) => onChange("gender", e.target.value)}
            className={`${styles.select} ${errors.gender ? styles.selectError : ""}`}
            aria-required="true"
            aria-invalid={!!errors.gender}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          {errors.gender && (
            <span className={styles.fieldError} role="alert">
              {errors.gender}
            </span>
          )}
        </div>

        {/** Date of Birth */}
        <FloatingInput
          id="dateOfBirth"
          label="Date of Birth"
          value={data.dateOfBirth}
          onChange={(e) => onChange("dateOfBirth", e.target.value)}
          type="date"
          required
          error={errors.dateOfBirth}
        />

        {/**
         * Age — read only, auto-calculated from DOB.
         * Shows "Auto-calculated" as placeholder when empty.
         */}
        <div className={styles.fieldWrapper}>
          <div className={styles.selectGroup}>
            <label htmlFor="age" className={styles.selectLabel}>
              Age
            </label>
            <input
              id="age"
              type="text"
              value={data.age ? `${data.age} years` : ""}
              readOnly
              placeholder="Auto-calculated"
              className={styles.floatingInputReadonly}
              style={{
                height: 48,
                fontSize: 16,
                fontFamily: "inherit",
                width: "100%",
              }}
              aria-label="Age — automatically calculated from date of birth"
            />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 4 — Marital Status
       * Full width select
       */}
      <div className={styles.formGrid1}>
        <div className={styles.selectGroup}>
          <label
            htmlFor="maritalStatus"
            className={`${styles.selectLabel} ${styles.selectLabelRequired}`}
          >
            Marital Status
          </label>
          <select
            id="maritalStatus"
            value={data.maritalStatus}
            onChange={(e) => onChange("maritalStatus", e.target.value)}
            className={`${styles.select} ${
              errors.maritalStatus ? styles.selectError : ""
            }`}
            aria-required="true"
            aria-invalid={!!errors.maritalStatus}
          >
            <option value="">Select marital status</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
          {errors.maritalStatus && (
            <span className={styles.fieldError} role="alert">
              {errors.maritalStatus}
            </span>
          )}
        </div>
      </div>

      {/** Divider between Personal and Location sections */}
      <div className={styles.sectionDivider} />

      {/** ===== LOCATION INFORMATION SECTION ===== */}
      <h3 className={styles.subSectionTitle}>Location Information</h3>

      {/**
       * ROW 5 — Country, State of Origin
       * Two columns — both required
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="country"
          label="Country"
          value={data.country}
          onChange={(e) => onChange("country", e.target.value)}
          required
          error={errors.country}
          autoComplete="country-name"
        />
        <FloatingInput
          id="stateOfOrigin"
          label="State of Origin"
          value={data.stateOfOrigin}
          onChange={(e) => onChange("stateOfOrigin", e.target.value)}
          required
          error={errors.stateOfOrigin}
        />
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 6 — Residential State, City
       * Two columns — optional
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="residentialState"
          label="Residential State"
          value={data.residentialState}
          onChange={(e) => onChange("residentialState", e.target.value)}
          autoComplete="address-level1"
        />
        <FloatingInput
          id="city"
          label="City"
          value={data.city}
          onChange={(e) => onChange("city", e.target.value)}
          autoComplete="address-level2"
        />
      </div>

      <div style={{ marginTop: 24 }} />

      {/**
       * ROW 7 — LGA, Address
       * Two columns — optional
       */}
      <div className={styles.formGrid2}>
        <FloatingInput
          id="lga"
          label="LGA"
          value={data.lga}
          onChange={(e) => onChange("lga", e.target.value)}
        />
        <FloatingInput
          id="address"
          label="Address"
          value={data.address}
          onChange={(e) => onChange("address", e.target.value)}
          autoComplete="street-address"
        />
      </div>
    </div>
  );
}
