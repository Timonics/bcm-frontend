/**
 * bands-api.types.ts
 * Live API contracts from http://109.123.252.164:3009/api-json
 * Source snapshot: docs/api/openapi.json
 */

export type BandType = "male" | "female" | "mixed";
export type BandStatus = "active" | "archived";
export type BandGender = "male" | "female";
export type BandMemberStatus = "active" | "suspended";
export type BandExecutiveRole =
  | "patron"
  | "matron"
  | "captain"
  | "vice_captain"
  | "secretary";
export type BandLeadershipStatus = "active" | "acting" | "ended";

// ─── Overview (used in list) ───────────────────────────────────────────────
export interface BandOverviewResponseDto {
  id: string;
  name: string;
  code?: string;
  bandType: BandType;
  hasAgeBracket?: boolean;
  minAge?: number;
  maxAge?: number;
  ageBracket?: string;
  description?: string;
  status: BandStatus;
  totalMembers: number;
  activeMembers: number;
  overgrownMembers: number;
  updatedAt: string;
}

// ─── Detail ─────────────────────────────────────────────────────────────────
export interface BandCoordinatorRef {
  id?: string;
  memberId?: string;
  name?: string;
  email?: string;
  phone?: string;
  [k: string]: unknown;
}

export interface BandDetailResponseDto {
  id: string;
  name: string;
  code?: string;
  bandType: BandType;
  hasAgeBracket?: boolean;
  minAge?: number;
  maxAge?: number;
  ageBracket?: string;
  description?: string;
  status: BandStatus;
  coordinator?: BandCoordinatorRef | null;
  captain?: BandCoordinatorRef | null;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
  totalMembers: number;
  updatedAt: string;
}

// ─── Members ───────────────────────────────────────────────────────────────
export interface BandMemberResponseDto {
  id: string;
  memberCode: string;
  name: string;
  gender: BandGender;
  age?: number;
  joinDate: string;
  attendance?: number;
  status: BandMemberStatus;
  isOvergrown: boolean;
}

// ─── Leadership ────────────────────────────────────────────────────────────
export interface BandLeadershipResponseDto {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate?: string;
  email?: string;
  phone?: string;
  status: BandLeadershipStatus;
  daysRemaining?: number;
}

// ─── Payloads ──────────────────────────────────────────────────────────────
export interface CreateBandDto {
  name: string;
  bandType: BandType;
  code?: string;
  hasAgeBracket?: boolean;
  minAge?: number;
  maxAge?: number;
  description?: string;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
}

export interface UpdateBandDto {
  name?: string;
  code?: string;
  bandType?: BandType;
  hasAgeBracket?: boolean;
  minAge?: number;
  maxAge?: number;
  description?: string;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
}

export interface AddBandMemberDto {
  memberId: string;
  startDate?: string;
}

export interface AssignBandExecutiveDto {
  memberId: string;
  role: BandExecutiveRole;
  startDate?: string;
  endDate?: string;
}
