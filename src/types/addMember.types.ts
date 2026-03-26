/**
 * addMember.types.ts
 *
 * TypeScript types for the Add Member multi-step form.
 * Covers all 4 steps: Bio Data, Church Info,
 * Academics & Work, Review & Submit.
 *
 * When backend is ready, AddMemberPayload is what
 * gets sent to POST /api/members
 */

/**
 * Step 1 — Personal/Bio Data
 */
export interface BioDataForm {
  firstName: string;
  middleName: string;
  surname: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "";
  dateOfBirth: string;
  /** Auto-calculated from dateOfBirth — not user-entered */
  age: string;
  maritalStatus: "Single" | "Married" | "Divorced" | "Widowed" | "";
  /** Location fields */
  country: string;
  stateOfOrigin: string;
  residentialState: string;
  city: string;
  lga: string;
  address: string;
}

/**
 * Step 2 — Church Information
 */
export interface ChurchInfoForm {
  /**
   * Member status — multi-select checkboxes.
   * Can have multiple values at once.
   */
  memberStatus: ("Active" | "Pre Youth" | "Baptized" | "ETS")[];
  baptismStatus: "Baptized" | "Not Baptized" | "Pending Baptism" | "";
  /**
   * Baptism details — only shown when baptismStatus === "Baptized"
   */
  baptismLocation: string;
  baptismDate: string;
  /**
   * Present band — only enabled when BOTH
   * dateOfBirth (from step 1) AND baptismStatus are filled.
   */
  presentBand:
    | "Choir Band"
    | "Youth Band"
    | "Men's Band"
    | "Women's Band"
    | "Children's Band"
    | "";
  /**
   * Units — multi-select checkboxes.
   * Can belong to multiple units.
   */
  units: (
    | "Music Ministry"
    | "Media Team"
    | "Ushering"
    | "Teaching"
    | "Protocol"
    | "First Aid"
  )[];
  membershipPath:
    | "Transfer"
    | "New Convert"
    | "Birth"
    | "Marriage"
    | "";
}

/**
 * Step 3 — Academics & Work
 */
export interface AcademicsForm {
  /** Educational background */
  institution: string;
  course: string;
  qualification:
    | "High School"
    | "Diploma"
    | "Bachelor's Degree"
    | "Master's Degree"
    | "PhD"
    | "";
  eduStartDate: string;
  eduEndDate: string;
  /** Employment information */
  placeOfWork: string;
  officeAddress: string;
}

/**
 * Full form state — combines all 4 steps.
 * Stored in component state and persisted to
 * sessionStorage so data survives accidental
 * navigation away and back.
 */
export interface AddMemberFormState {
  step1: BioDataForm;
  step2: ChurchInfoForm;
  step3: AcademicsForm;
}

/**
 * Step number type — 1 through 4
 */
export type StepNumber = 1 | 2 | 3 | 4;

/**
 * StepConfig
 * Metadata for each step shown in the stepper.
 */
export interface StepConfig {
  number: StepNumber;
  label: string;
  sublabel: string;
  icon: string;
}

/**
 * AddMemberPayload
 * Final shape sent to the API on form submission.
 *
 * TODO: Wire up to POST /api/members when backend ready.
 * Backend team handles member ID generation.
 */
export interface AddMemberPayload extends AddMemberFormState {
  submittedAt: string;
}