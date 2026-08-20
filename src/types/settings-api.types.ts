// Settings endpoints accept arbitrary JSON. The Swagger schema is empty
// for these DTOs — the backend stores a flexible config blob per module.

export type SettingsModule =
  | "general"
  | "attendance"
  | "attendance-rules"
  | "band-overgrowth"
  | "leadership-tenure"
  | "membership-rules"
  | "notification-rules";

export const SETTINGS_MODULES: {
  id: SettingsModule;
  label: string;
  description: string;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Church name, contact info, defaults",
  },
  {
    id: "attendance",
    label: "Attendance",
    description: "Attendance tracking configuration",
  },
  {
    id: "attendance-rules",
    label: "Attendance Rules",
    description: "Thresholds and validation rules",
  },
  {
    id: "band-overgrowth",
    label: "Band Overgrowth",
    description: "Limits for band membership size",
  },
  {
    id: "leadership-tenure",
    label: "Leadership Tenure",
    description: "Default tenure durations and renewal rules",
  },
  {
    id: "membership-rules",
    label: "Membership Rules",
    description: "Membership criteria and lifecycle",
  },
  {
    id: "notification-rules",
    label: "Notification Rules",
    description: "Which events trigger notifications",
  },
];

export type SettingsPayload = Record<string, unknown>;
