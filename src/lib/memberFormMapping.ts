// src/lib/memberFormMapping.ts
// Shared pure functions for converting between the Add/Edit Member form
// state (BioDataForm/ChurchInfoForm/AcademicsForm) and the API payload/
// response shapes. Used by both useAddMember (POST /members) and
// useEditMember (PATCH /members/{id}) so the two forms stay in sync.

import type { ApiMember, CreateMemberPayload } from "@/types/member-api.types";
import type {
  AddMemberFormState,
  ChurchInfoForm,
} from "@/types/addMember.types";

/**
 * calculateAge
 * Derives age in years from a date string (yyyy-mm-dd).
 * Returns empty string if date is invalid or incomplete.
 */
export function calculateAge(dateOfBirth: string): string {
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

const BAND_NAME_VALUES = [
  "Choir Band",
  "Youth Band",
  "Men's Band",
  "Women's Band",
  "Children's Band",
] as const;

const UNIT_NAME_VALUES = [
  "Music Ministry",
  "Media Team",
  "Ushering",
  "Teaching",
  "Protocol",
  "First Aid",
] as const;

/** Case-insensitive match against a known option list; "" if nothing matches. */
function matchOption<T extends string>(options: readonly T[], value?: string | null): T | "" {
  const found = options.find((o) => o.toLowerCase() === (value ?? "").toLowerCase());
  return found ?? "";
}

/** ISO datetime -> yyyy-mm-dd for <input type="date"> */
function toDateInputValue(value?: string): string {
  if (!value) return "";
  return value.slice(0, 10);
}

/**
 * apiMemberToFormState
 * Converts a fetched ApiMember into the Add/Edit form's UI shape, used to
 * pre-fill the Edit Member form.
 *
 * Some UI fields (band/unit checkboxes, baptism location/date) are backed
 * by hard-coded option lists that don't yet map to real backend band/unit
 * IDs — same limitation as the Add Member form (see formStateToPayload
 * below). Values that don't match a known option are dropped rather than
 * guessed.
 */
export function apiMemberToFormState(member: ApiMember): AddMemberFormState {
  const dateOfBirth = toDateInputValue(member.dob);

  const memberStatus: ChurchInfoForm["memberStatus"] = [];
  if (member.suspensionStatus === "active") memberStatus.push("Active");
  if (member.enrollPreYouth) memberStatus.push("Pre Youth");
  if (member.enrollBaptismal) memberStatus.push("Baptized");
  if (member.enrollETS) memberStatus.push("ETS");

  const units: ChurchInfoForm["units"] = (member.units ?? [])
    .map((u) => matchOption(UNIT_NAME_VALUES, u.name))
    .filter((name): name is (typeof UNIT_NAME_VALUES)[number] => name !== "");

  const academic = member.academics?.[0];

  return {
    step1: {
      firstName: member.firstName ?? "",
      middleName: member.middleName ?? "",
      surname: member.surname ?? "",
      email: member.email ?? "",
      phone: member.phone ?? "",
      gender: matchOption(["Male", "Female"], member.gender),
      dateOfBirth,
      age: calculateAge(dateOfBirth),
      maritalStatus: matchOption(["Single", "Married", "Divorced", "Widowed"], member.maritalStatus),
      country: member.country ?? "",
      stateOfOrigin: member.stateOfOrigin ?? "",
      residentialState: member.residentialState ?? "",
      city: member.city ?? "",
      lga: member.lga ?? "",
      address: member.addressLine ?? "",
    },
    step2: {
      memberStatus,
      baptismStatus: matchOption(["Baptized", "Not Baptized", "Pending Baptism"], member.baptismStatus),
      baptismLocation: "",
      baptismDate: "",
      presentBand: matchOption(BAND_NAME_VALUES, member.band?.name),
      units,
      membershipPath: matchOption(["Transfer", "New Convert", "Birth", "Marriage"], member.membershipPath),
    },
    step3: {
      institution: academic?.institution ?? "",
      course: academic?.courseProgram ?? "",
      qualification: matchOption(
        ["High School", "Diploma", "Bachelor's Degree", "Master's Degree", "PhD"],
        academic?.qualification,
      ),
      eduStartDate: toDateInputValue(academic?.startDate),
      eduEndDate: toDateInputValue(academic?.endDate),
      placeOfWork: member.placeOfWork ?? "",
      officeAddress: member.officeAddress ?? "",
    },
  };
}

/**
 * formStateToPayload
 * Converts the Add/Edit form's UI state into the API payload shape.
 */
export function formStateToPayload(formData: AddMemberFormState): CreateMemberPayload {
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
