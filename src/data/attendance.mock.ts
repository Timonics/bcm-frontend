/**
 * attendance.mock.ts
 *
 * Generates realistic mock attendance data using @faker-js/faker.
 * Used as the data source until the real API is connected.
 *
 * TODO: Remove this file and replace all usages with
 * real API calls via attendance.service.ts when backend is ready.
 */

import { faker } from "@faker-js/faker";
import type {
  AttendanceRecord,
  EventType,
  AttendanceStatus,
  AttendanceStats,
} from "@/types/attendance.types";

const EVENT_TYPES: EventType[] = [
  "Sunday Service",
  "Wednesday Service",
  "Youth Meeting",
  "Prayer Meeting",
  "Special Service",
  "Bible Study",
  "Choir Practice",
  "Workers Meeting",
  "Outreach",
  "Conference",
];

const LOCATIONS = [
  "Main Auditorium",
  "Youth Hall",
  "Prayer Room",
  "Conference Hall",
  "Outdoor Grounds",
  "Fellowship Hall",
  "Chapel",
];

const STATUSES: AttendanceStatus[] = ["Verified", "Pending", "Draft"];

const RECORDED_BY = [
  "Pastor John Doe",
  "Elder Grace Owusu",
  "Deacon Sarah Brown",
  "Youth Pastor David Chen",
  "Elder Michael Wilson",
];

const EVENT_NAMES: Record<EventType, string[]> = {
  "Sunday Service": [
    "New Year Service",
    "Regular Sunday Service",
    "Communion Service",
    "Thanksgiving Service",
    "Family Service",
    "Healing Service",
  ],
  "Wednesday Service": ["Bible Study", "Prayer Meeting", "Midweek Service", "Teaching Service"],
  "Youth Meeting": ["Youth Night", "Youth Conference", "Youth Summit", "Young Adults Fellowship"],
  "Prayer Meeting": ["Morning Prayer", "Night Vigil", "All Night Prayer", "Fasting Prayer"],
  "Special Service": [
    "Christmas Day Service",
    "Easter Sunday",
    "Leadership Conference",
    "Annual Convention",
  ],
  "Bible Study": ["Book of Romans", "Gospel of John", "Acts Study", "Prophetic Study"],
  "Choir Practice": ["Weekly Practice", "Concert Rehearsal", "Recording Session"],
  "Workers Meeting": ["Leadership Training", "Ushers Meeting", "Technical Team Meeting"],
  "Outreach": [
    "Community Outreach",
    "Hospital Visit",
    "Prison Ministry",
    "School Evangelism",
  ],
  "Conference": ["Annual Conference", "Leadership Summit", "Women's Conference", "Men's Conference"],
};

function generateEventName(eventType: EventType): string {
  const names = EVENT_NAMES[eventType];
  return faker.helpers.arrayElement(names);
}

function generateDate(): string {
  const start = new Date();
  start.setFullYear(start.getFullYear() - 1);
  const end = new Date();
  return faker.date.between({ from: start, to: end }).toISOString().split("T")[0];
}

function generateAttendanceRecord(index: number): AttendanceRecord {
  const eventType = faker.helpers.arrayElement(EVENT_TYPES);
  const totalAttendance = faker.number.int({ min: 50, max: 2000 });
  const adults = Math.floor(totalAttendance * faker.number.float({ min: 0.4, max: 0.6 }));
  const youth = Math.floor(totalAttendance * faker.number.float({ min: 0.2, max: 0.3 }));
  const children = totalAttendance - adults - youth;
  const firstTimers = faker.number.int({ min: 0, max: Math.floor(totalAttendance * 0.1) });

  return {
    id: `att${1000 + index + 1}`,
    date: generateDate(),
    eventType,
    eventName: generateEventName(eventType),
    location: faker.helpers.arrayElement(LOCATIONS),
    totalAttendance,
    adults,
    youth,
    children,
    firstTimers,
    notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }),
    recordedBy: faker.helpers.arrayElement(RECORDED_BY),
    status: faker.helpers.arrayElement(STATUSES),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const MOCK_ATTENDANCE_RECORDS: AttendanceRecord[] = Array.from(
  { length: 50 },
  (_, i) => generateAttendanceRecord(i)
);

export const MOCK_ATTENDANCE_STATS: AttendanceStats = {
  totalRecords: MOCK_ATTENDANCE_RECORDS.length,
  totalAttendance: MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.totalAttendance, 0),
  averageAttendance: Math.round(
    MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.totalAttendance, 0) /
      MOCK_ATTENDANCE_RECORDS.length
  ),
  thisMonthAttendance: MOCK_ATTENDANCE_RECORDS.filter((r) => {
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    return new Date(r.date) >= monthAgo;
  }).reduce((sum, r) => sum + r.totalAttendance, 0),
  weekTrend: 12.5,
  highestAttendance: (() => {
    const sorted = [...MOCK_ATTENDANCE_RECORDS].sort((a, b) => b.totalAttendance - a.totalAttendance);
    return {
      count: sorted[0]?.totalAttendance || 0,
      eventName: sorted[0]?.eventName || "",
      date: sorted[0]?.date || "",
    };
  })(),
  lowestAttendance: (() => {
    const sorted = [...MOCK_ATTENDANCE_RECORDS].sort((a, b) => a.totalAttendance - b.totalAttendance);
    return {
      count: sorted[0]?.totalAttendance || 0,
      eventName: sorted[0]?.eventName || "",
      date: sorted[0]?.date || "",
    };
  })(),
  adultsCount: MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.adults, 0),
  youthCount: MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.youth, 0),
  childrenCount: MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.children, 0),
  firstTimersCount: MOCK_ATTENDANCE_RECORDS.reduce((sum, r) => sum + r.firstTimers, 0),
};