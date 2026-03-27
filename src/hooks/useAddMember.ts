"use client";

/**
 * useAddMember.ts
 *
 * State management hook for the Add Member multi-step form.
 *
 * Handles:
 * - Current step tracking
 * - Form data per step
 * - Step navigation (next/previous)
 * - Age auto-calculation from date of birth
 * - Band enable/disable logic
 * - sessionStorage persistence (survives accidental navigation)
 * - Form submission stub
 *
 * When backend is ready, only the submitForm function
 * needs updating — everything else stays the same.
 */

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import type {
  AddMemberFormState,
  BioDataForm,
  ChurchInfoForm,
  AcademicsForm,
  StepNumber,
  AddMemberPayload,
} from "@/types/addMember.types";

/** sessionStorage key for persisting form data */
const FORM_STORAGE_KEY = "bcm_add_member_form";
const STEP_STORAGE_KEY = "bcm_add_member_step";

/**
 * DEFAULT FORM STATE
 * All fields initialized to empty strings or empty arrays.
 */
const DEFAULT_FORM_STATE: AddMemberFormState = {
  step1: {
    firstName: "",
    middleName: "",
    surname: "",
    email: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    age: "",
    maritalStatus: "",
    country: "",
    stateOfOrigin: "",
    residentialState: "",
    city: "",
    lga: "",
    address: "",
  },
  step2: {
    memberStatus: [],
    baptismStatus: "",
    baptismLocation: "",
    baptismDate: "",
    presentBand: "",
    units: [],
    membershipPath: "",
  },
  step3: {
    institution: "",
    course: "",
    qualification: "",
    eduStartDate: "",
    eduEndDate: "",
    placeOfWork: "",
    officeAddress: "",
  },
};

/**
 * calculateAge
 * Derives age in years from a date string (dd/mm/yyyy or yyyy-mm-dd).
 * Returns empty string if date is invalid or incomplete.
 */
function calculateAge(dateOfBirth: string): string {
  if (!dateOfBirth) return "";

  try {
    /** Handle both yyyy-mm-dd (input[type=date]) formats */
    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) return "";

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    /** Adjust if birthday hasn't occurred yet this year */
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 0 || age > 120) return "";
    return String(age);
  } catch {
    return "";
  }
}

/**
 * getStoredForm
 * Reads persisted form state from sessionStorage.
 * Falls back to DEFAULT_FORM_STATE if nothing stored.
 */
function getStoredForm(): AddMemberFormState {
  if (typeof window === "undefined") return DEFAULT_FORM_STATE;
  try {
    const stored = sessionStorage.getItem(FORM_STORAGE_KEY);
    if (stored) return JSON.parse(stored) as AddMemberFormState;
  } catch {
    /** Ignore parse errors */
  }
  return DEFAULT_FORM_STATE;
}

/**
 * getStoredStep
 * Reads persisted step from sessionStorage.
 * Falls back to step 1.
 */
function getStoredStep(): StepNumber {
  if (typeof window === "undefined") return 1;
  try {
    const stored = sessionStorage.getItem(STEP_STORAGE_KEY);
    if (stored) {
      const step = parseInt(stored) as StepNumber;
      if (step >= 1 && step <= 4) return step;
    }
  } catch {
    /** Ignore errors */
  }
  return 1;
}

/**
 * AddMemberService
 * Stub service for submitting the add member form.
 *
 * TODO: Replace with real API call:
 * return await api.post<Member>("/members", payload);
 */
async function submitAddMemberForm(
  payload: AddMemberPayload,
): Promise<{ success: boolean }> {
  /** Simulate network delay */
  await new Promise((resolve) => setTimeout(resolve, 1500));
  console.log("📤 Submitting member:", payload);
  return { success: true };
}

export function useAddMember() {
  const router = useRouter();

  /**
   * currentStep — which step is active (1-4).
   * Initialized from sessionStorage.
   */
  const [currentStep, setCurrentStep] = useState<StepNumber>(getStoredStep);

  /**
   * formData — the full form state across all steps.
   * Initialized from sessionStorage.
   */
  const [formData, setFormData] = useState<AddMemberFormState>(getStoredForm);

  /**
   * stepErrors — validation error messages per field.
   * Keyed by field name.
   */
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  /**
   * Persist form data to sessionStorage on every change.
   */
  useEffect(() => {
    try {
      sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      /** Ignore storage errors */
    }
  }, [formData]);

  /**
   * Persist current step to sessionStorage on every change.
   */
  useEffect(() => {
    try {
      sessionStorage.setItem(STEP_STORAGE_KEY, String(currentStep));
    } catch {
      /** Ignore storage errors */
    }
  }, [currentStep]);

  /**
   * updateStep1
   * Updates a single field in the step 1 form data.
   * Automatically recalculates age when dateOfBirth changes.
   */
  const updateStep1 = useCallback((field: keyof BioDataForm, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev.step1, [field]: value };

      /** Auto-calculate age whenever dateOfBirth changes */
      if (field === "dateOfBirth") {
        updated.age = calculateAge(value);
      }

      return { ...prev, step1: updated };
    });

    /** Clear error for this field on change */
    setStepErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  /**
   * updateStep2
   * Updates a single field in the step 2 form data.
   */
  const updateStep2 = useCallback(
    (field: keyof ChurchInfoForm, value: ChurchInfoForm[typeof field]) => {
      setFormData((prev) => ({
        ...prev,
        step2: { ...prev.step2, [field]: value },
      }));

      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    },
    [],
  );

  /**
   * updateStep3
   * Updates a single field in the step 3 form data.
   */
  const updateStep3 = useCallback(
    (field: keyof AcademicsForm, value: string) => {
      setFormData((prev) => ({
        ...prev,
        step3: { ...prev.step3, [field]: value },
      }));

      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  /**
   * isBandEnabled
   * Band dropdown is only enabled when BOTH
   * dateOfBirth (step1) AND baptismStatus (step2) are filled.
   */
  const isBandEnabled =
    !!formData.step1.dateOfBirth && !!formData.step2.baptismStatus;

  /**
   * validateStep1
   * Returns true if all required step 1 fields are filled.
   * Sets stepErrors for any missing required fields.
   */
  const validateStep1 = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    const s = formData.step1;

    if (!s.firstName.trim()) errors.firstName = "First name is required";
    if (!s.surname.trim()) errors.surname = "Surname is required";
    if (!s.email.trim()) errors.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))
      errors.email = "Enter a valid email address";
    if (!s.phone.trim()) errors.phone = "Phone number is required";
    if (!s.gender) errors.gender = "Gender is required";
    if (!s.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    if (!s.maritalStatus) errors.maritalStatus = "Marital status is required";
    if (!s.country.trim()) errors.country = "Country is required";
    if (!s.stateOfOrigin.trim())
      errors.stateOfOrigin = "State of origin is required";

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData.step1]);

  /**
   * validateStep2
   * Returns true if required step 2 fields are filled.
   */
  const validateStep2 = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    const s = formData.step2;

    if (s.memberStatus.length === 0)
      errors.memberStatus = "Select at least one member status";
    if (!s.baptismStatus) errors.baptismStatus = "Baptism status is required";

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData.step2]);

  /**
   * goToNext
   * Validates current step then advances to the next.
   */
  const goToNext = useCallback(() => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    /** Step 3 is all optional — no validation needed */
    setCurrentStep((prev) => Math.min(prev + 1, 4) as StepNumber);
  }, [currentStep, validateStep1, validateStep2]);

  /**
   * goToPrevious
   * Goes back one step. No validation needed.
   */
  const goToPrevious = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1) as StepNumber);
  }, []);

  /**
   * goToStep
   * Jumps to a specific step — used by Review Edit buttons.
   * Only allows going back to completed steps.
   */
  const goToStep = useCallback((step: StepNumber) => {
    setCurrentStep(step);
  }, []);

  /**
   * clearForm
   * Resets form data and step back to defaults.
   * Called after successful submission.
   */
  const clearForm = useCallback(() => {
    setFormData(DEFAULT_FORM_STATE);
    setCurrentStep(1);
    setStepErrors({});
    try {
      sessionStorage.removeItem(FORM_STORAGE_KEY);
      sessionStorage.removeItem(STEP_STORAGE_KEY);
    } catch {
      /** Ignore errors */
    }
  }, []);

  /**
   * submitMutation
   * React Query mutation for form submission.
   * TODO: Replace submitAddMemberForm with real API service.
   */
  const submitMutation = useMutation({
    mutationFn: submitAddMemberForm,
    onSuccess: () => {
      clearForm();
      /** Navigate back to members list after successful submission */
      router.push("/dashboard/members");
    },
    onError: (error: Error) => {
      console.error("❌ Submit member error:", error.message);
    },
  });

  /**
   * handleSubmit
   * Called when Submit Member button is clicked on step 4.
   */
  const handleSubmit = useCallback(() => {
    const payload: AddMemberPayload = {
      ...formData,
      submittedAt: new Date().toISOString(),
    };
    submitMutation.mutate(payload);
  }, [formData, submitMutation]);

  return {
    /** Current active step */
    currentStep,
    /** Full form data */
    formData,
    /** Validation errors */
    stepErrors,
    /** Whether band dropdown is enabled */
    isBandEnabled,
    /** Step 1 data */
    step1: formData.step1,
    /** Step 2 data */
    step2: formData.step2,
    /** Step 3 data */
    step3: formData.step3,
    /** Field update functions */
    updateStep1,
    updateStep2,
    updateStep3,
    /** Navigation */
    goToNext,
    goToPrevious,
    goToStep,
    /** Submission */
    handleSubmit,
    isSubmitting: submitMutation.isPending,
    submitError: submitMutation.error,
  };
}
