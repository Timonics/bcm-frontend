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
 * - Real API submission to POST /members
 */

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { MemberService } from "@/services/members.service";
import type { CreateMemberPayload } from "@/types/member-api.types";
import type {
  AddMemberFormState,
  BioDataForm,
  ChurchInfoForm,
  AcademicsForm,
  StepNumber,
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
 * Derives age in years from a date string (yyyy-mm-dd).
 * Returns empty string if date is invalid or incomplete.
 */
function calculateAge(dateOfBirth: string): string {
  if (!dateOfBirth) return "";

  try {
    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) return "";

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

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
 * Helper: Convert UI form state to API payload (CreateMemberPayload)
 */
function formStateToPayload(formData: AddMemberFormState): CreateMemberPayload {
  // Map member status strings to API flags
  const memberStatus = formData.step2.memberStatus;
  const enrollPreYouth = memberStatus.includes("Pre Youth");
  const enrollBaptismal = memberStatus.includes("Baptized");
  const enrollETS = memberStatus.includes("ETS");

  return {
    memberCode: "", // Backend will generate
    firstName: formData.step1.firstName,
    middleName: formData.step1.middleName || undefined,
    surname: formData.step1.surname,
    email: formData.step1.email,
    phone: formData.step1.phone,
    gender: formData.step1.gender.toLowerCase() as "male" | "female",
    dob: formData.step1.dateOfBirth,
    maritalStatus: formData.step1.maritalStatus.toLowerCase(),
    stateOfOrigin: formData.step1.stateOfOrigin,
    country: formData.step1.country,
    residentialState: formData.step1.residentialState,
    city: formData.step1.city,
    lga: formData.step1.lga,
    occupation: "", // Not in UI yet – can be added later
    addressLine: formData.step1.address,
    membershipPath: formData.step2.membershipPath.toLowerCase(),
    baptismStatus: formData.step2.baptismStatus.toLowerCase(),
    bandId: undefined, // Map from presentBand when band API is ready
    unitIds: [], // Map from units when unit API is ready
    enrollPreYouth,
    enrollBaptismal,
    enrollETS,
    classBatchIds: [], // Not in UI yet
    academics: formData.step3.institution
      ? [
          {
            institution: formData.step3.institution,
            courseProgram: formData.step3.course,
            qualification: formData.step3.qualification,
            startDate: formData.step3.eduStartDate,
            endDate: formData.step3.eduEndDate,
          },
        ]
      : [],
    placeOfWork: formData.step3.placeOfWork || undefined,
    officeAddress: formData.step3.officeAddress || undefined,
  };
}

export function useAddMember() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<StepNumber>(getStoredStep);
  const [formData, setFormData] = useState<AddMemberFormState>(getStoredForm);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  // Persist form data to sessionStorage on every change
  useEffect(() => {
    try {
      sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      /* ignore */
    }
  }, [formData]);

  // Persist current step to sessionStorage on every change
  useEffect(() => {
    try {
      sessionStorage.setItem(STEP_STORAGE_KEY, String(currentStep));
    } catch {
      /* ignore */
    }
  }, [currentStep]);

  // Update Step1 with auto‑age calculation
  const updateStep1 = useCallback((field: keyof BioDataForm, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev.step1, [field]: value };
      if (field === "dateOfBirth") {
        updated.age = calculateAge(value);
      }
      return { ...prev, step1: updated };
    });
    setStepErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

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

  const isBandEnabled =
    !!formData.step1.dateOfBirth && !!formData.step2.baptismStatus;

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

  const validateStep2 = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    const s = formData.step2;

    if (s.memberStatus.length === 0)
      errors.memberStatus = "Select at least one member status";
    if (!s.baptismStatus) errors.baptismStatus = "Baptism status is required";

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData.step2]);

  const goToNext = useCallback(() => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setCurrentStep((prev) => Math.min(prev + 1, 4) as StepNumber);
  }, [currentStep, validateStep1, validateStep2]);

  const goToPrevious = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1) as StepNumber);
  }, []);

  const goToStep = useCallback((step: StepNumber) => {
    setCurrentStep(step);
  }, []);

  const clearForm = useCallback(() => {
    setFormData(DEFAULT_FORM_STATE);
    setCurrentStep(1);
    setStepErrors({});
    try {
      sessionStorage.removeItem(FORM_STORAGE_KEY);
      sessionStorage.removeItem(STEP_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  // ✅ Real API mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      const payload = formStateToPayload(formData);
      const response = await MemberService.createMember(payload);
      return response;
    },
    onSuccess: () => {
      toast.success("Member created successfully");
      clearForm();
      router.push("/dashboard/members");
    },
    onError: (error: any) => {
      console.error("Submit error:", error);
      toast.error(error?.message || "Failed to create member");
    },
  });

  const handleSubmit = useCallback(() => {
    submitMutation.mutate();
  }, [submitMutation]);

  return {
    currentStep,
    formData,
    stepErrors,
    isBandEnabled,
    step1: formData.step1,
    step2: formData.step2,
    step3: formData.step3,
    updateStep1,
    updateStep2,
    updateStep3,
    goToNext,
    goToPrevious,
    goToStep,
    handleSubmit,
    isSubmitting: submitMutation.isPending,
    submitError: submitMutation.error,
  };
}