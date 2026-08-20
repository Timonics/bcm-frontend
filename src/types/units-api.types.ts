/**
 * units-api.types.ts — Live API contracts from http://109.123.252.164:3009/api-json
 */

export type UnitStatus = "active" | "archived";
export type UnitGender = "male" | "female";
export type UnitMemberStatus = "active" | "inactive";
export type UnitLeadershipStatus = "active" | "acting" | "ended";
export type UnitLeadershipRole =
  | "head_of_unit"
  | "assistant_head"
  | "secretary";

export interface UnitOverviewResponseDto {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status: UnitStatus;
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  coordinator?: string;
  updatedAt: string;
}

export interface UnitCoordinatorRef {
  id?: string;
  memberId?: string;
  name?: string;
  email?: string;
  phone?: string;
  [k: string]: unknown;
}

export interface UnitDetailResponseDto {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status: UnitStatus;
  coordinator?: UnitCoordinatorRef | null;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  leadershipAlerts: number;
  updatedAt: string;
}

export interface UnitMemberResponseDto {
  id: string;
  name: string;
  gender: UnitGender;
  age?: number;
  email?: string;
  phone?: string;
  joinDate: string;
  attendance?: number;
  status: UnitMemberStatus;
}

export interface UnitLeadershipResponseDto {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate?: string;
  email?: string;
  phone?: string;
  status: UnitLeadershipStatus;
  daysRemaining?: number;
}

export interface UnitOverviewStatsDto {
  totalUnits: number;
  totalMembers: number;
  leadershipAlerts: number;
  activeUnits: number;
}

export interface CreateUnitDto {
  name: string;
  code?: string;
  description?: string;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
  status?: UnitStatus;
}

export interface UpdateUnitDto {
  name?: string;
  code?: string;
  description?: string;
  foundedDate?: string;
  meetingScheduleDay?: string;
  meetingScheduleTime?: string;
  status?: UnitStatus;
}

export interface AddUnitMemberDto {
  memberId: string;
  startDate?: string;
}

export interface AssignUnitLeadershipDto {
  memberId: string;
  role: UnitLeadershipRole;
  startDate?: string;
  endDate?: string;
}
