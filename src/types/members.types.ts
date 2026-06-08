/**
 * member.types.ts
 *
 * All TypeScript types and interfaces for the Members module.
 * Used across components, hooks, services, and mock data.
 * When backend is ready, these types should match the API response shape.
 */

/**
 * Gender options for a church member.
 */
export type Gender = "Male" | "Female";

/**
 * Band a member belongs to.
 */
export type Band =
  | "Choir Band"
  | "Youth Band"
  | "Children's Band"
  | "Men's Band"
  | "Women's Band";

/**
 * Units/departments a member is involved in.
 * A member can belong to multiple units.
 */
export type Unit =
  | "Music Ministry"
  | "Media Team"
  | "Ushering"
  | "Teaching"
  | "Protocol"
  | "Drama"
  | "Choir"
  | "Security"
  | "First Aid"
  | "Sound"
  | "Counseling";

/**
 * Membership status of a member.
 * A member can have multiple status tags.
 */
export type MemberStatus =
  | "Active"
  | "Suspended"
  | "Baptism"
  | "Pre Youth"
  | "ETS"
  | "Overgrown Band";

/**
 * Class/spiritual level a member is in.
 */
export type MemberClass =
  | "Foundation"
  | "Leadership"
  | "Discipleship"
  | "Evangelism";

/**
 * Flag type — indicates a special condition on a member's record.
 * Used to show colored icon indicators in the Flags column.
 */
export type FlagType =
  | "birthday"    // Clock icon — birthday soon
  | "warning"     // Warning triangle — needs attention
  | "suspended"   // Red circle — suspended member
  | "none";       // No flag

/**
 * Member
 * Core data shape for a single church member.
 * This is what the API will return per member.
 *
 * TODO: Replace mock data with real API response
 * when backend is ready.
 */
export interface Member {
  /** Unique member ID e.g. "BCM1001" */
  id: string;
  /** Member code from API, can be same as ID or different */
  memberCode: string;
  /** Full name of the member */
  name: string;
  /** Member's gender */
  gender: Gender;
  /** Member's age in years */
  age: number;
  /** Band the member belongs to */
  band: Band;
  /** Units/departments the member is part of */
  units: Unit[];
  /** Status tags — can have multiple */
  statuses: MemberStatus[];
  /** Class/spiritual level */
  memberClass: MemberClass;
  /** Flag indicator for special conditions */
  flag: FlagType;
  /** Member's initials — derived from name for avatar */
  initials: string;
  /** Avatar background color — assigned per member */
  avatarColor: string;
}

/**
 * MemberFilters
 * Shape of the active filters applied to the members list.
 * Empty string means "all" / no filter applied.
 */
export interface MemberFilters {
  search: string;
  gender: Gender | "";
  band: Band | "";
  unit: Unit | "";
  memberClass: MemberClass | "";
  status: MemberStatus | "";
}

/**
 * PaginationState
 * Tracks current page and page size for the members table.
 */
export interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalItems: number;
}

/**
 * MembersApiResponse
 * Shape of what the real API will return.
 * TODO: Wire up when backend endpoint is ready.
 * Endpoint: GET /api/members
 */
export interface MembersApiResponse {
  data: Member[];
  total: number;
  page: number;
  pageSize: number;
}