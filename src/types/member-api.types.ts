/**
 * member-api.types.ts
 *
 * Raw shapes from the live BCM backend (MemberResponseDto, etc.).
 * Source: docs/api/openapi.json (snapshotted from http://109.123.252.164:3009/api-json).
 *
 * The UI-facing shapes live in src/types/members.types.ts and are derived.
 */

// ─── Band / Unit nested refs inside MemberResponseDto ─────────────────────────
export interface ApiBandRef {
  id: string;
  name: string;
  [k: string]: unknown;
}

export interface ApiUnitRef {
  id: string;
  name: string;
  [k: string]: unknown;
}

// ─── Single member response (MemberResponseDto) ───────────────────────────────
export interface ApiMember {
  id: string;
  memberCode?: string;
  firstName: string;
  middleName?: string;
  surname: string;
  email?: string;
  phone?: string;
  gender: string; // "male" | "female" (not enforced by backend)
  age?: number;
  dob?: string; // ISO date-time
  maritalStatus?: string;
  stateOfOrigin?: string;
  country?: string;
  residentialState?: string;
  city?: string;
  lga?: string;
  occupation?: string;
  addressLine?: string;
  membershipPath?: string;
  suspensionStatus?: string; // "active" | "suspended" | "overgrown"
  band?: ApiBandRef | null;
  units?: ApiUnitRef[];
  academics?: AcademicRecord[];
  // Optional fields the existing UI consumed. The live backend's
  // MemberResponseDto does not document these, but they may be present
  // in the response. Optional so detail page is resilient to gaps.
  baptismStatus?: string;
  enrollPreYouth?: boolean;
  enrollETS?: boolean;
  enrollBaptismal?: boolean;
  placeOfWork?: string;
  officeAddress?: string;
  classBatchIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AcademicRecord {
  institution: string;
  courseProgram?: string;
  qualification?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * GET /members returns a plain array — NOT a paginated envelope.
 * The backend filters via query params (search, gender, bandId, unitId, classBatchId, status, limit, page)
 * but does not return total/page metadata in the response.
 */
export type MembersListResponse = ApiMember[];

/**
 * Query parameters for GET /members
 */
export interface MembersQueryParams {
  search?: string;
  gender?: "male" | "female";
  bandId?: string;
  unitId?: string;
  classBatchId?: string;
  status?: "active" | "suspended" | "overgrown";
  limit?: number;
  page?: number;
}

/**
 * Stats from GET /members/overview (MemberOverviewDto)
 */
export interface MemberStatsResponse {
  totalMembers: number;
  active: number;
  overgrown: number;
  suspended: number;
}

/**
 * Payload for POST /members (CreateMemberDto)
 * Only firstName, surname, and gender are required per the Swagger spec.
 */
export interface CreateMemberPayload {
  memberCode?: string;
  firstName: string;
  middleName?: string;
  surname: string;
  email?: string;
  phone?: string;
  gender: string;
  dob?: string;
  maritalStatus?: string;
  stateOfOrigin?: string;
  country?: string;
  residentialState?: string;
  city?: string;
  lga?: string;
  occupation?: string;
  addressLine?: string;
  membershipPath?: string;
  baptismStatus?: string;
  bandId?: string;
  unitIds?: string[];
  enrollPreYouth?: boolean;
  enrollBaptismal?: boolean;
  enrollETS?: boolean;
  classBatchIds?: string[];
  academics?: AcademicRecord[];
  placeOfWork?: string;
  officeAddress?: string;
}

/**
 * Payload for PATCH /members/{id} (UpdateMemberDto) — all fields optional.
 */
export type UpdateMemberPayload = Partial<CreateMemberPayload>;
