/**
 * members.mock.ts
 *
 * Generates realistic mock member data using @faker-js/faker.
 * Used as the data source until the real API is connected.
 *
 * TODO: Remove this file and replace all usages with
 * real API calls via member.service.ts when backend is ready.
 *
 * Generate count: 1,284 members to match the UI stats.
 */

import { faker } from "@faker-js/faker";
import type {
  Member,
  Gender,
  Band,
  Unit,
  MemberStatus,
  MemberClass,
  FlagType,
} from "@/types/members.types";

/** Available bands — matches dropdown options */
const BANDS: Band[] = [
  "Choir Band",
  "Youth Band",
  "Children's Band",
  "Men's Band",
  "Women's Band",
];

/** Available units — matches dropdown options */
const UNITS: Unit[] = [
  "Music Ministry",
  "Media Team",
  "Ushering",
  "Teaching",
  "Protocol",
  "Drama",
  "Choir",
  "Security",
  "First Aid",
  "Sound",
  "Counseling",
];

/** Available classes — matches dropdown options */
const CLASSES: MemberClass[] = [
  "Foundation",
  "Leadership",
  "Discipleship",
  "Evangelism",
];

/**
 * STATUS_SETS
 * Realistic combinations of statuses a member can have.
 * Mirrors what's shown in the screenshots.
 */
const STATUS_SETS: MemberStatus[][] = [
  ["Baptism", "ETS", "Active"],
  ["Baptism", "Active"],
  ["Pre Youth", "Active"],
  ["Baptism", "ETS", "Suspended"],
  ["Baptism", "ETS", "Overgrown Band"],
  ["Active"],
  ["Pre Youth"],
  ["Baptism", "Suspended"],
];

/**
 * Avatar background colors
 * Soft pastel tones used for member initials avatars.
 */
const AVATAR_COLORS = [
  "#DBEAFE", // blue
  "#D1FAE5", // green
  "#FEF3C7", // yellow
  "#FCE7F3", // pink
  "#EDE9FE", // purple
  "#FFEDD5", // orange
];

/**
 * FLAG_TYPES
 * Weighted distribution of flag types.
 * Most members have no flag.
 */
const FLAG_TYPES: FlagType[] = [
  "none",
  "none",
  "none",
  "none",
  "none",
  "none",
  "none",
  "birthday",
  "warning",
  "suspended",
];

/**
 * getInitials
 * Extracts the first letter of first and last name.
 * e.g. "Sarah Johnson" → "SJ"
 */
function getInitials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * generateMember
 * Creates a single realistic mock member object.
 */
function generateMember(index: number): Member {
  /** Force gender based on band logic */
  const band = faker.helpers.arrayElement(BANDS);

  let gender: Gender;
  if (band === "Men's Band") {
    gender = "Male";
  } else if (band === "Women's Band") {
    gender = "Female";
  } else {
    gender = faker.helpers.arrayElement<Gender>(["Male", "Female"]);
  }

  const firstName =
    gender === "Male"
      ? faker.person.firstName("male")
      : faker.person.firstName("female");
  const lastName = faker.person.lastName();
  const name = `${firstName} ${lastName}`;

  /** Age logic — Children's Band members are younger */
  let age: number;
  if (band === "Children's Band") {
    age = faker.number.int({ min: 8, max: 17 });
  } else if (band === "Youth Band") {
    age = faker.number.int({ min: 15, max: 30 });
  } else {
    age = faker.number.int({ min: 20, max: 65 });
  }

  /** Pick 1-2 units randomly */
  const unitCount = faker.number.int({ min: 1, max: 2 });
  const units = faker.helpers.arrayElements(UNITS, unitCount) as Unit[];

  /** Status set — pick realistic combination */
  const statuses = faker.helpers.arrayElement(STATUS_SETS);

  /** Derive flag from statuses */
  let flag: FlagType = "none";
  if (statuses.includes("Suspended")) {
    flag = "suspended";
  } else if (statuses.includes("Overgrown Band")) {
    flag = "warning";
  } else {
    flag = faker.helpers.arrayElement(FLAG_TYPES);
  }

  const id = `BCM${String(1000 + index + 1).padStart(4, "0")}`;

  return {
    id,
    memberCode: id,
    name,
    gender,
    age,
    band,
    units,
    statuses,
    memberClass: faker.helpers.arrayElement(CLASSES),
    flag,
    initials: getInitials(name),
    avatarColor: faker.helpers.arrayElement(AVATAR_COLORS),
  };
}

/**
 * MOCK_MEMBERS
 * Full array of 1,284 generated members.
 * Generated once at module load — consistent across renders.
 *
 * TODO: Replace with real API data from GET /api/members
 */
export const MOCK_MEMBERS: Member[] = Array.from({ length: 1284 }, (_, i) =>
  generateMember(i),
);

/**
 * getMockStats
 * Computes summary stats from mock data.
 * Mirrors the 4 stat cards on the Members page.
 *
 * TODO: Replace with GET /api/members/stats
 */
export function getMockStats() {
  const total = MOCK_MEMBERS.length;
  const active = MOCK_MEMBERS.filter((m) =>
    m.statuses.includes("Active"),
  ).length;
  const overgrown = MOCK_MEMBERS.filter((m) =>
    m.statuses.includes("Overgrown Band"),
  ).length;
  const suspended = MOCK_MEMBERS.filter((m) =>
    m.statuses.includes("Suspended"),
  ).length;

  return { total, active, overgrown, suspended };
}
