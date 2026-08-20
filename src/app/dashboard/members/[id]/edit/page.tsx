"use client";

/**
 * [id]/edit/page.tsx — Edit Member Page
 *
 * Single-page edit form covering the same three sections as the Add
 * Member wizard (Bio Data, Church Info, Academics & Work) — editing an
 * existing member doesn't need Add's linear step-by-step onboarding flow,
 * so all sections are shown together, pre-filled from the member's
 * current data.
 *
 * State is managed by useEditMember, which loads the member via
 * useMemberDetail and submits through PATCH /members/{id}.
 */

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader, Loader2 } from "lucide-react";
import { useEditMember } from "@/hooks/useEditMember";
import StepBioData from "@/components/dashboard/addMember/StepbioData";
import StepChurchInfo from "@/components/dashboard/addMember/StepChurchInfo";
import StepAcademics from "@/components/dashboard/addMember/StepAcademics";
import styles from "@/styles/addMember.module.css";

export default function EditMemberPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;

  const {
    isLoading,
    loadError,
    step1,
    step2,
    step3,
    errors,
    updateStep1,
    updateStep2,
    updateStep3,
    handleSubmit,
    isSubmitting,
  } = useEditMember(memberId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading member...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Member not found or error loading.
        </p>
        <button onClick={() => router.push("/dashboard/members")} className={styles.nextBtn}>
          Back to Members
        </button>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>

      {/** PAGE HEADER */}
      <div className={styles.pageHeader}>
        <button
          onClick={() => router.push(`/dashboard/members/${memberId}`)}
          className={styles.backLink}
          aria-label="Back to member profile"
        >
          <ArrowLeft width={16} height={16} aria-hidden="true" />
          Back to Profile
        </button>

        <h1 className={styles.pageTitle}>Edit Member</h1>
        <p className={styles.pageSubtitle}>
          Update the member&apos;s bio, church, and academic details
        </p>
      </div>

      {/** All three sections shown together — no stepper needed for edits */}
      <StepBioData data={step1} errors={errors} onChange={updateStep1} />
      <div style={{ marginTop: 24 }} />
      <StepChurchInfo data={step2} step1Data={step1} errors={errors} onChange={updateStep2} />
      <div style={{ marginTop: 24 }} />
      <StepAcademics data={step3} errors={errors} onChange={updateStep3} />

      {/** NAVIGATION FOOTER — Cancel + Save Changes */}
      <div className={styles.navFooter}>
        <button
          onClick={() => router.push(`/dashboard/members/${memberId}`)}
          className={styles.prevBtn}
          disabled={isSubmitting}
          aria-label="Cancel editing"
        >
          <ArrowLeft width={16} height={16} aria-hidden="true" />
          Cancel
        </button>

        <span />

        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={styles.submitBtn}
          aria-label="Save member changes"
        >
          {isSubmitting ? (
            <>
              <Loader className={styles.spinnerIcon} aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <Check width={16} height={16} aria-hidden="true" />
              Save Changes
            </>
          )}
        </button>
      </div>

    </div>
  );
}
