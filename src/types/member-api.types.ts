/**
 * Raw member as returned by GET /members
 */

export interface AcademicRecord {
  institution: string;
  courseProgram: string;
  qualification: string;
  startDate: string;
  endDate: string;
}

export interface ApiBand {
  id?: string;
  name: string;
  description?: string;
}

export interface ApiUnit {
  id?: string;
  name: string;
  description?: string;
}

export interface ApiBandMembership {
  id?: string;
  band: ApiBand;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface ApiUnitMembership {
  id?: string;
  unit: ApiUnit;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface ApiClassBatch {
  id?: string;
  name: string;
}

export interface ApiClassEnrollment {
  id?: string;
  classBatch?: ApiClassBatch;
  startDate?: string;
  endDate?: string;
}

export interface ApiMember {
  id?: string;                     // may not be in single member response
  memberCode: string;
  firstName: string;
  middleName?: string;
  surname: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  dob: string;                     // YYYY-MM-DD
  maritalStatus: string;
  stateOfOrigin: string;
  country: string;
  residentialState: string;
  city: string;
  lga: string;
  occupation: string;
  addressLine: string;
  membershipPath: string;
  baptismStatus: string;           // e.g., "baptized", "not baptized"
  bandId?: string;
  unitIds?: string[];
  enrollPreYouth: boolean;
  enrollBaptismal: boolean;
  enrollETS: boolean;
  classBatchIds?: string[];
  academics?: AcademicRecord[];
  bandMemberships?: ApiBandMembership[];
  unitMemberships?: ApiUnitMembership[];
  classEnrollments?: ApiClassEnrollment[];
  placeOfWork?: string;
  officeAddress?: string;
  suspensionStatus?: "active" | "suspended";
  createdAt?: string;
  updatedAt?: string;
}
/**
 * Paginated response from GET /members
 */
export interface MembersApiResponse {
  data: ApiMember[];
  total: number;
  page: string;          // API returns as string
  limit: string;
  totalPages: number;
}

/**
 * Query parameters for GET /members
 */
export interface MembersQueryParams {
  search?: string;
  gender?: string;
  bandId?: string;
  unitId?: string;
  classBatchId?: string;
  status?: string;       // suspensionStatus? Confirm with backend
  limit?: number;
  page?: number;
}

/**
 * Stats from GET /members/overview
 */
export interface MemberStatsResponse {
  totalMembers: number;
  active: number;
  overgrown: number;
  suspended: number;
}

/**
 * Payload for POST /members (create)
 * Matches the API example exactly.
 */
export interface CreateMemberPayload {
  memberCode: string;
  firstName: string;
  middleName?: string;
  surname: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  dob: string;               // YYYY-MM-DD
  maritalStatus: string;
  stateOfOrigin: string;
  country: string;
  residentialState: string;
  city: string;
  lga: string;
  occupation: string;
  addressLine: string;
  membershipPath: string;
  baptismStatus: string;
  bandId?: string;
  unitIds?: string[];
  enrollPreYouth?: boolean;
  enrollBaptismal?: boolean;
  enrollETS?: boolean;
  classBatchIds?: string[];
  academics?: Array<{
    institution: string;
    courseProgram: string;
    qualification: string;
    startDate: string;
    endDate: string;
  }>;
  placeOfWork?: string;
  officeAddress?: string;
}

/**
 * Payload for PATCH /members/{id}
 * All fields optional.
 */
export type UpdateMemberPayload = Partial<CreateMemberPayload>;