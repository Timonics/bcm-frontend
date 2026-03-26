"use client";

/**
 * add/page.tsx — Add New Member Page
 *
 * 4-step form for adding a new church member.
 * Assembled from individual step components.
 *
 * Structure:
 * - Page header with "← Back to Members" link (step 1 only)
 * - Stepper showing progress across 4 steps
 * - Active step form component
 * - Navigation footer with Previous/Next/Submit
 *
 * State is managed by useAddMember hook.
 * Form data persists to sessionStorage so it
 * survives accidental navigation away and back.
 *
 * Routes:
 * - Back to members list: /dashboard/members
 * - On submit success: redirects to /dashboard/members
 */

import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader } from "lucide-react";
import { useAddMember } from "@/hooks/useAddMember";
import AddMemberStepper from "@/components/dashboard/addMember/AddMemberStepper";
import StepBioData from "@/components/dashboard/addMember/StepbioData";
import StepChurchInfo from "@/components/dashboard/addMember/StepChurchInfo";
import StepAcademics from "@/components/dashboard/addMember/StepAcademics";
import StepReview from "@/components/dashboard/addMember/StepReview";
import styles from "@/styles/addMember.module.css";

export default function AddMemberPage() {
  const router = useRouter();

  /**
   * useAddMember hook
   * Provides all form state, navigation, and submission.
   */
  const {
    currentStep,
    formData,
    stepErrors,
    step1,
    step2,
    step3,
    updateStep1,
    updateStep2,
    updateStep3,
    goToNext,
    goToPrevious,
    goToStep,
    handleSubmit,
    isSubmitting,
  } = useAddMember();

  /**
   * renderStep
   * Renders the correct form component for the active step.
   */
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          /**
           * STEP 1 — Bio Data
           * Personal information + location fields.
           */
          <StepBioData
            data={step1}
            errors={stepErrors}
            onChange={updateStep1}
          />
        );

      case 2:
        return (
          /**
           * STEP 2 — Church Information
           * Member status, baptism, band, units, membership path.
           * Passes step1Data so band conditional logic
           * can check if dateOfBirth is filled.
           */
          <StepChurchInfo
            data={step2}
            step1Data={step1}
            errors={stepErrors}
            onChange={updateStep2}
          />
        );

      case 3:
        return (
          /**
           * STEP 3 — Academics & Work
           * All optional — education + employment fields.
           */
          <StepAcademics
            data={step3}
            errors={stepErrors}
            onChange={updateStep3}
          />
        );

      case 4:
        return (
          /**
           * STEP 4 — Review & Submit
           * Summary of all entered data with Edit buttons.
           * onEdit jumps back to the specified step.
           */
          <StepReview
            formData={formData}
            onEdit={goToStep}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.pageWrapper}>

      {/**
       * PAGE HEADER
       * Shows "← Back to Members" only on step 1.
       * On steps 2-4 the Previous button serves
       * as the back navigation instead.
       */}
      <div className={styles.pageHeader}>

        {/**
         * BACK TO MEMBERS LINK
         * Only visible on step 1.
         * Navigates back to /dashboard/members.
         */}
        {currentStep === 1 && (
          <button
            onClick={() => router.push("/dashboard/members")}
            className={styles.backLink}
            aria-label="Back to members list"
          >
            <ArrowLeft width={16} height={16} aria-hidden="true" />
            Back to Members
          </button>
        )}

        <h1 className={styles.pageTitle}>Add Member</h1>
        <p className={styles.pageSubtitle}>
          Complete all steps to add a new member to the system
        </p>

      </div>

      {/**
       * STEPPER
       * Shows all 4 steps with completed/active/pending states.
       * Updates automatically as currentStep changes.
       */}
      <AddMemberStepper currentStep={currentStep} />

      {/**
       * ACTIVE STEP FORM
       * Renders the correct step component.
       * Switches based on currentStep value.
       */}
      {renderStep()}

      {/**
       * NAVIGATION FOOTER
       * Contains Previous button + step indicator + Next/Submit button.
       * Previous is hidden on step 1 (back link handles it).
       * Submit button appears on step 4.
       */}
      <div className={styles.navFooter}>

        {/**
         * PREVIOUS BUTTON
         * Hidden on step 1 — back link handles going back.
         * Visible on steps 2, 3, 4.
         */}
        {currentStep > 1 ? (
          <button
            onClick={goToPrevious}
            className={styles.prevBtn}
            disabled={isSubmitting}
            aria-label="Go to previous step"
          >
            <ArrowLeft width={16} height={16} aria-hidden="true" />
            Previous
          </button>
        ) : (
          /**
           * Empty div keeps the step indicator centered
           * when Previous button is hidden on step 1.
           */
          <div />
        )}

        {/**
         * STEP INDICATOR
         * "Step X of 4" centered between buttons.
         */}
        <span className={styles.stepIndicator}>
          Step {currentStep} of 4
        </span>

        {/**
         * NEXT / SUBMIT BUTTON
         * Shows "Next →" on steps 1-3.
         * Shows "✓ Submit Member" on step 4.
         * Disabled while submitting.
         */}
        {currentStep < 4 ? (
          <button
            onClick={goToNext}
            className={styles.nextBtn}
            aria-label="Go to next step"
          >
            Next
            <ArrowRight width={16} height={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={styles.submitBtn}
            aria-label="Submit new member"
          >
            {isSubmitting ? (
              <>
                <Loader
                  className={styles.spinnerIcon}
                  aria-hidden="true"
                />
                Submitting...
              </>
            ) : (
              <>
                <Check width={16} height={16} aria-hidden="true" />
                Submit Member
              </>
            )}
          </button>
        )}

      </div>

    </div>
  );
}