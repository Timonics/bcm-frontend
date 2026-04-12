/**
 * committees.mock.ts
 *
 * Generates realistic mock committee/project data using @faker-js/faker.
 * Used as the data source until the real API is connected.
 *
 * TODO: Remove this file and replace all usages with
 * real API calls via committee.service.ts when backend is ready.
 */

import { faker } from "@faker-js/faker";
import type {
  Project,
  ProjectType,
  ProjectStatus,
  ProjectsStats,
  ProjectHistory,
  HistoryActionType,
  ArchivedProject,
  CommitteeLeader,
  CommitteeMember,
  LeadershipRole,
} from "@/types/committees.types";

/** Available project types */
const PROJECT_TYPES: ProjectType[] = [
  "Evangelism",
  "Worship",
  "Education",
  "Infrastructure",
  "Welfare",
  "Youth",
  "General",
  "Program",
  "Event",
  "Construction",
  "Outreach",
];

/** Leadership roles */
const LEADERSHIP_ROLES: LeadershipRole[] = ["Chairperson", "Secretary", "Coordinator"];

/** History action types */
const HISTORY_ACTIONS: { type: HistoryActionType; action: string }[] = [
  { type: "member_added", action: "Member Added" },
  { type: "member_removed", action: "Member Removed" },
  { type: "status_change", action: "Status Change" },
  { type: "project_updated", action: "Project Updated" },
  { type: "milestone_achieved", action: "Milestone Achieved" },
  { type: "leadership_assigned", action: "Leadership Assigned" },
  { type: "leadership_ended", action: "Leadership Ended" },
];

/** Church units for members */
const UNITS = [
  "Accra Central",
  "Kumasi",
  "Tema",
  "Takoradi",
  "Cape Coast",
  "Tamale",
  "Ho",
  "Sunyani",
];

/** Bands for members */
const BANDS = ["Band A", "Band B", "Band C", "Band D", "Band E", "Band F"];

/** Member names pool */
const FIRST_NAMES = {
  male: [
    "Kwame", "Kofi", "Yaw", "Kojo", "Kwaku", "John", "David", "Michael",
    "Emmanuel", "Daniel", "Samuel", "Joseph", "Peter", "James", "Thomas",
  ],
  female: [
    "Ama", "Adwoa", "Akua", "Yaa", "Afua", "Sarah", "Mary", "Grace",
    "Elizabeth", "Rebecca", "Esther", "Hannah", "Patience", "Joyce", "Victoria",
  ],
  last: [
    "Mensah", "Asante", "Boateng", "Osei", "Appiah", "Owusu", "Addo", "Frimpong",
    "Agyemang", "Darko", "Nkrumah", "Asare", "Kumi", "Ofosu", "Boakye",
  ],
};

/** Generate random date within range */
function randomDate(start: Date, end: Date): string {
  return faker.date.between({ from: start, to: end }).toISOString().split("T")[0];
}

/** Generate member name */
function generateMemberName(): string {
  const gender = faker.helpers.arrayElement(["male", "female"]);
  const firstName = faker.helpers.arrayElement(FIRST_NAMES[gender as keyof typeof FIRST_NAMES]);
  const lastName = faker.helpers.arrayElement(FIRST_NAMES.last);
  return `${firstName} ${lastName}`;
}

/** Generate member initials */
function getInitials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

/** Generate avatar color */
function getAvatarColor(): string {
  const colors = ["#DBEAFE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#EDE9FE", "#FFEDD5"];
  return faker.helpers.arrayElement(colors);
}

/** Generate a single project */
function generateProject(index: number): Project {
  const year = faker.helpers.arrayElement([2025, 2024, 2023]);
  const status = faker.helpers.arrayElement<ProjectStatus>(["Active", "Planned", "Completed"]);
  const startDate = randomDate(new Date(`${year}-01-01`), new Date(`${year}-06-30`));
  const endDate =
    status === "Completed"
      ? randomDate(new Date(startDate), new Date(`${year}-12-31`))
      : faker.helpers.maybe(() => randomDate(new Date(startDate), new Date(`${year}-12-31`)), {
          probability: 0.7,
        });

  return {
    id: `p${1000 + index + 1}`,
    projectName:
      faker.helpers.arrayElement([
        "Easter Revival Campaign",
        "Christmas Carol Service",
        "Youth Leadership Summit",
        "Church Building Renovation",
        "Community Welfare Program",
        "Annual Music Festival",
        "Sunday School Curriculum Review",
        "Women's Conference",
        "Men's Fellowship Program",
        "Evangelism Crusade",
        "Outreach Campaign",
        "Leadership Training Workshop",
        "Bible Study Initiative",
        "Prayer Conference",
        "Harvest Celebration",
      ]) + ` ${year}`,
    projectType: faker.helpers.arrayElement(PROJECT_TYPES),
    year,
    committeeSize: faker.number.int({ min: 5, max: 25 }),
    status,
    startDate,
    endDate,
    description: faker.lorem.paragraph(),
    progress:
      status === "Active"
        ? faker.number.int({ min: 10, max: 85 })
        : status === "Completed"
        ? 100
        : undefined,
    completedDate: status === "Completed" ? endDate : undefined,
  };
}

/** MOCK_PROJECTS - 50 generated projects */
export const MOCK_PROJECTS: Project[] = Array.from({ length: 50 }, (_, i) =>
  generateProject(i)
);

/**
 * getMockProjectHistory
 * Returns mock history for a specific project
 */
export function getMockProjectHistory(projectId: string): ProjectHistory[] {
  const project = MOCK_PROJECTS.find((p) => p.id === projectId);
  if (!project) return [];

  const history: ProjectHistory[] = [];
  const actions = faker.helpers.arrayElements(HISTORY_ACTIONS, { min: 5, max: 12 });

  actions.forEach((action, index) => {
    const date = randomDate(
      new Date(project.startDate),
      new Date(project.endDate || new Date())
    );

    let description = "";
    switch (action.type) {
      case "member_added":
        description = `Added ${generateMemberName()} as ${faker.helpers.arrayElement([
          "Member",
          "Coordinator",
          "Secretary",
        ])}`;
        break;
      case "member_removed":
        description = `Removed ${generateMemberName()} from committee`;
        break;
      case "status_change":
        description = `Project status changed to ${project.status}`;
        break;
      case "project_updated":
        description = "Updated project details and timeline";
        break;
      case "milestone_achieved":
        description = "Completed a major project milestone";
        break;
      case "leadership_assigned":
        description = `Assigned ${generateMemberName()} as ${faker.helpers.arrayElement(
          LEADERSHIP_ROLES
        )}`;
        break;
      case "leadership_ended":
        description = `Leadership term ended for ${faker.helpers.arrayElement(LEADERSHIP_ROLES)}`;
        break;
    }

    history.push({
      id: `ph${index + 1}`,
      date,
      action: action.action,
      performedBy: generateMemberName(),
      description,
      type: action.type,
    });
  });

  // Sort by date descending
  return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * getMockArchivedProjects
 * Returns mock archived/completed projects
 */
export function getMockArchivedProjects(): ArchivedProject[] {
  const completedProjects = MOCK_PROJECTS.filter((p) => p.status === "Completed");

  return completedProjects.map((project) => {
    const hasChairperson = faker.datatype.boolean();
    const hasSecretary = faker.datatype.boolean();
    const hasCoordinator = faker.datatype.boolean();

    return {
      ...project,
      leadership: {
        chairperson: hasChairperson
          ? {
              name: generateMemberName(),
              unit: faker.helpers.arrayElement(UNITS),
              email: faker.internet.email(),
            }
          : undefined,
        secretary: hasSecretary
          ? {
              name: generateMemberName(),
              unit: faker.helpers.arrayElement(UNITS),
              email: faker.internet.email(),
            }
          : undefined,
        coordinator: hasCoordinator
          ? {
              name: generateMemberName(),
              unit: faker.helpers.arrayElement(UNITS),
              email: faker.internet.email(),
            }
          : undefined,
      },
      achievements: faker.helpers.maybe(() =>
        faker.helpers.arrayElement([
          "Successfully completed project ahead of schedule",
          "Exceeded all project goals and objectives",
          "Received positive feedback from stakeholders",
          "Completed under budget by 15%",
          "Trained over 200 participants",
          "Reached 1,000+ community members",
        ])
      ),
    };
  });
}

/**
 * getMockCommitteeLeadership
 * Returns mock leadership roles for a project
 */
export function getMockCommitteeLeadership(projectId: string): CommitteeLeader[] {
  const currentYear = new Date().getFullYear();

  return LEADERSHIP_ROLES.map((role, index) => {
    const isAssigned = faker.datatype.boolean({ probability: 0.7 });
    const tenureStart = randomDate(new Date(`${currentYear}-01-01`), new Date(`${currentYear}-03-01`));
    const tenureEnd = randomDate(new Date(tenureStart), new Date(`${currentYear + 1}-01-01`));

    const daysRemaining = Math.ceil(
      (new Date(tenureEnd).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    let status: "Active" | "Expiring Soon" | "Expired" = "Active";
    if (daysRemaining < 0) status = "Expired";
    else if (daysRemaining <= 30) status = "Expiring Soon";

    return {
      id: `cl${index + 1}`,
      roleId: `rl${index + 1}`,
      roleName: role,
      memberId: isAssigned ? `m${faker.number.int({ min: 1, max: 100 })}` : undefined,
      memberName: isAssigned ? generateMemberName() : undefined,
      memberEmail: isAssigned ? faker.internet.email() : undefined,
      memberPhone: isAssigned ? faker.phone.number() : undefined,
      memberUnit: isAssigned ? faker.helpers.arrayElement(UNITS) : undefined,
      tenureStart: isAssigned ? tenureStart : undefined,
      tenureEnd: isAssigned ? tenureEnd : undefined,
      status,
      isAssigned,
    };
  });
}

/**
 * getMockCommitteeMembers
 * Returns mock committee members for a project
 */
export function getMockCommitteeMembers(projectId: string): CommitteeMember[] {
  const project = MOCK_PROJECTS.find((p) => p.id === projectId);
  if (!project) return [];

  const count = Math.min(project.committeeSize, 15);
  const members: CommitteeMember[] = [];

  for (let i = 0; i < count; i++) {
    const name = generateMemberName();
    const startDate = randomDate(
      new Date(project.startDate),
      new Date(project.endDate || new Date())
    );
    const endDate = project.endDate
      ? randomDate(new Date(startDate), new Date(project.endDate))
      : randomDate(new Date(startDate), new Date(`${project.year + 1}-01-01`));

    const daysRemaining = Math.ceil(
      (new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    let status: "Active" | "Expiring Soon" | "Expired" | "Inactive" = "Active";
    if (daysRemaining < 0) status = "Expired";
    else if (daysRemaining <= 30) status = "Expiring Soon";
    else if (faker.datatype.boolean({ probability: 0.05 })) status = "Inactive";

    members.push({
      id: `cm${i + 1}`,
      memberId: `m${faker.number.int({ min: 1, max: 500 })}`,
      name,
      role: faker.helpers.arrayElement([
        "Logistics Coordinator",
        "Outreach Coordinator",
        "Media & Communications",
        "Volunteer Coordinator",
        "Technical Support",
        "Prayer Team Lead",
        "Finance Lead",
        "Administrative Assistant",
      ]),
      position: faker.helpers.arrayElement(["Member", "Chairperson", "Secretary", "Coordinator"]),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      band: faker.helpers.arrayElement(BANDS),
      unit: faker.helpers.arrayElement(UNITS),
      assignedDate: startDate,
      startDate,
      endDate,
      status,
      avatarColor: getAvatarColor(),
      initials: getInitials(name),
    });
  }

  return members;
}