/**
 * members.types.ts
 *
 * UI-side types for the Members module.
 *
 * The MembersFilter dropdowns (band, unit, class) are populated from
 * the live backend (`/bands`, `/units`, `/classes/.../batches`) — so they
 * carry the real backend UUID and a display label. The remaining filters
 * (gender, status) are static enums.
 */

export type Gender = "Male" | "Female";

export type MemberStatus =
  | "Active"
  | "Suspended"
  | "Baptism"
  | "Pre Youth"
  | "ETS"
  | "Overgrown Band";

/**
 * Filter option used for dropdowns whose values come from the backend
 * (bands, units, classes). The `id` is sent to the API as a query
 * param; the `label` is shown to the user.
 */
export interface NamedFilterOption {
  id: string;
  label: string;
}

export interface Member {
  /** Backend member UUID */
  id: string;
  /** Member code from API (e.g. BCM1001) */
  memberCode: string;
  /** Full name */
  name: string;
  gender: Gender;
  age: number;
  /** Resolved band label (display only — backend stores bandId) */
  band: string;
  /** Unit display names */
  units: string[];
  statuses: MemberStatus[];
  memberClass: string;
  /** "none" means no flag indicator */
  flag: "birthday" | "warning" | "suspended" | "none";
  initials: string;
  avatarColor: string;
}

export interface MemberFilters {
  search: string;
  gender: Gender | "";
  /** bandId for the API */
  bandId: string;
  /** unitId for the API */
  unitId: string;
  /** classBatchId for the API */
  classBatchId: string;
  status: MemberStatus | "";
}

export interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalItems: number;
}

/* ─── Legacy compatibility aliases ──────────────────────────────────────────
 *
 * The mock data file (data/members.mock.ts) and a few historical
 * components still import a few of the original enum names. We re-export
 * them here so they keep working — they map to the same string values
 * the backend now uses. Once the legacy modules are migrated they can
 * be deleted.
 */

export type FlagType = "birthday" | "warning" | "suspended" | "none";

export type Band =
  | "Choir Band"
  | "Youth Band"
  | "Children's Band"
  | "Men's Band"
  | "Women's Band";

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

export type MemberClass =
  | "Foundation"
  | "Leadership"
  | "Discipleship"
  | "Evangelism";
