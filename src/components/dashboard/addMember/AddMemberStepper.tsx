/**
 * AddMemberStepper.tsx
 *
 * Horizontal step progress indicator for the Add Member form.
 * Shows 4 steps with icons, labels, and connection lines.
 *
 * Step states:
 * - Pending  — gray circle, not yet reached
 * - Active   — blue circle, current step
 * - Completed — green circle with checkmark
 *
 * Connection lines between steps turn green when
 * the left step is completed.
 */

import {
  User,
  Church,
  Briefcase,
  FileCheck,
  Check,
} from "lucide-react";
import type { StepNumber } from "@/types/addMember.types";
import styles from "@/styles/addMember.module.css";

interface AddMemberStepperProps {
  currentStep: StepNumber;
}

/**
 * STEPS_CONFIG
 * Metadata for each step shown in the stepper.
 * Update labels and icons here if steps change.
 */
const STEPS_CONFIG = [
  {
    number: 1 as StepNumber,
    label: "Bio Data",
    sublabel: "Step 1",
    icon: User,
  },
  {
    number: 2 as StepNumber,
    label: "Church Information",
    sublabel: "Step 2",
    icon: Church,
  },
  {
    number: 3 as StepNumber,
    label: "Academics & Work",
    sublabel: "Step 3",
    icon: Briefcase,
  },
  {
    number: 4 as StepNumber,
    label: "Review & Submit",
    sublabel: "Step 4",
    icon: FileCheck,
  },
];

export default function AddMemberStepper({
  currentStep,
}: AddMemberStepperProps) {
  return (
    <div className={styles.stepperCard}>
      <div className={styles.stepperRow}>
        {STEPS_CONFIG.map((step) => {
          const Icon = step.icon;

          /**
           * Determine step state:
           * completed — step number is less than current step
           * active    — step number equals current step
           * pending   — step number is greater than current step
           */
          const isCompleted = step.number < currentStep;
          const isActive = step.number === currentStep;

          /**
           * Circle class — applies correct color per state
           */
          const circleClass = isCompleted
            ? styles.stepCircleCompleted
            : isActive
            ? styles.stepCircleActive
            : styles.stepCirclePending;

          /**
           * Label class — applies correct color per state
           */
          const labelClass = isCompleted
            ? styles.stepLabelCompleted
            : isActive
            ? styles.stepLabelActive
            : "";

          /**
           * Icon class — white on active/completed, gray on pending
           */
          const iconClass = isCompleted || isActive
            ? isCompleted
              ? styles.stepIconCompleted
              : styles.stepIconActive
            : styles.stepIcon;

          return (
            <div
              key={step.number}
              /**
               * Apply "completed" class to the item so the
               * ::after connector line turns green via CSS.
               */
              className={`${styles.stepItem} ${
                isCompleted ? styles.completed : ""
              }`}
            >
              {/**
               * STEP CIRCLE
               * Contains checkmark if completed,
               * step icon if active or pending.
               */}
              <div className={`${styles.stepCircle} ${circleClass}`}>
                {isCompleted ? (
                  /**
                   * COMPLETED — show white checkmark
                   */
                  <Check
                    width={18}
                    height={18}
                    className={styles.stepIconCompleted}
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                ) : (
                  /**
                   * ACTIVE or PENDING — show step icon
                   */
                  <Icon
                    width={20}
                    height={20}
                    className={iconClass}
                    aria-hidden="true"
                  />
                )}
              </div>

              {/**
               * STEP TEXT
               * Label + sublabel below the circle.
               */}
              <div className={styles.stepText}>
                <span className={`${styles.stepLabel} ${labelClass}`}>
                  {step.label}
                </span>
                <span className={styles.stepSublabel}>
                  {step.sublabel}
                </span>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}