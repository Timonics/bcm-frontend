"use client";

/**
 * useEditMember.ts
 *
 * State management hook for the Edit Member page.
 *
 * Mirrors useAddMember's field-update/validation shape (so it can reuse
 * StepBioData/StepChurchInfo/StepAcademics) but:
 * - loads the existing member via useMemberDetail and pre-fills the form
 * - has no step navigation — all sections are edited on one page
 * - submits via PATCH /members/{id} instead of POST /members
 */

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMemberDetail } from "@/hooks/useMemberDetails";
import { apiMemberToFormState, calculateAge, formStateToPayload } from "@/lib/memberFormMapping";
import type {
  AcademicsForm,
  AddMemberFormState,
  BioDataForm,
  ChurchInfoForm,
} from "@/types/addMember.types";

const EMPTY_FORM_STATE: AddMemberFormState = {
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

export function useEditMember(memberId: string) {
  const router = useRouter();
  const {
    data: member,
    isLoading: isLoadingMember,
    error: loadError,
    updateMember,
    isUpdating,
  } = useMemberDetail(memberId);

  const [formData, setFormData] = useState<AddMemberFormState>(EMPTY_FORM_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Pre-fill only once — later refetches (e.g. after save) shouldn't clobber edits in
  // progress. Set directly during render (React's documented pattern for adjusting state
  // from an async prop/query result) rather than in an effect, which would add an extra
  // post-paint render.
  const [hydrated, setHydrated] = useState(false);

  if (member && !hydrated) {
    setFormData(apiMemberToFormState(member));
    setHydrated(true);
  }

  const updateStep1 = useCallback((field: keyof BioDataForm, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev.step1, [field]: value };
      if (field === "dateOfBirth") {
        updated.age = calculateAge(value);
      }
      return { ...prev, step1: updated };
    });
    setErrors((prev) => {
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
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    },
    [],
  );

  const updateStep3 = useCallback((field: keyof AcademicsForm, value: string) => {
    setFormData((prev) => ({
      ...prev,
      step3: { ...prev.step3, [field]: value },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const s = formData.step1;
    const s2 = formData.step2;
    const next: Record<string, string> = {};

    if (!s.firstName.trim()) next.firstName = "First name is required";
    if (!s.surname.trim()) next.surname = "Surname is required";
    if (!s.email.trim()) next.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))
      next.email = "Enter a valid email address";
    if (!s.phone.trim()) next.phone = "Phone number is required";
    if (!s.gender) next.gender = "Gender is required";
    if (!s.dateOfBirth) next.dateOfBirth = "Date of birth is required";
    if (!s.maritalStatus) next.maritalStatus = "Marital status is required";
    if (!s.country.trim()) next.country = "Country is required";
    if (!s.stateOfOrigin.trim()) next.stateOfOrigin = "State of origin is required";
    if (s2.memberStatus.length === 0) next.memberStatus = "Select at least one member status";
    if (!s2.baptismStatus) next.baptismStatus = "Baptism status is required";

    setErrors(next);
    return Object.keys(next).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;
    // memberCode is backend-generated on create and must not be overwritten
    // with the empty placeholder formStateToPayload fills in for that flow.
    const { memberCode: _memberCode, ...payload } = formStateToPayload(formData);
    try {
      await updateMember(payload);
      toast.success("Member updated successfully");
      router.push(`/dashboard/members/${memberId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update member";
      toast.error(message);
    }
  }, [validate, formData, updateMember, router, memberId]);

  return {
    isLoading: isLoadingMember && !hydrated,
    loadError,
    step1: formData.step1,
    step2: formData.step2,
    step3: formData.step3,
    errors,
    updateStep1,
    updateStep2,
    updateStep3,
    handleSubmit,
    isSubmitting: isUpdating,
  };
}
