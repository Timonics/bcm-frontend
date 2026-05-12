"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlarmClock,
  BadgeAlert,
  Briefcase,
  Building2,
  Calendar,
  Clock3,
  Check,
  Crown,
  Globe,
  Download,
  Info,
  Layers3,
  Eye,
  Filter,
  GraduationCap,
  MoreVertical,
  Music,
  Plus,
  SquarePen,
  Search,
  ShieldAlert,
  Trash2,
  User,
  X,
  UserPlus,
  Users,
  UserX,
} from "lucide-react";

type LeadershipTab =
  | "SIC Leadership"
  | "Band Leadership"
  | "Department Leadership"
  | "Unit Leadership"
  | "Class Leadership"
  | "Committee Leadership";

type LeadershipStatus = "Active" | "Due" | "Vacant" | "Expired";
type ScopeType = "Global" | "District" | "Local" | "Contextual";

interface LeadershipRole {
  id: string;
  category: LeadershipTab;
  roleName: string;
  roleContext?: string;
  member: string;
  scope: ScopeType;
  startDate: string;
  endDate: string;
  status: LeadershipStatus;
  endDateNote?: string;
}

type RoleCategoryOption =
  | "SIC"
  | "Band"
  | "Department"
  | "Unit"
  | "Class"
  | "Committee";

type RoleScopeOption = "Global - Single Holder" | "Contextual - Per Band/Unit";

interface CreateRoleForm {
  roleName: string;
  roleCategory: RoleCategoryOption | "";
  roleDescription: string;
  roleScope: RoleScopeOption;
  requireTenure: boolean;
  tenureDurationValue: number;
  tenureDurationUnit: "Months" | "Years";
  canHoldMultipleRoles: boolean;
}

const initialCreateRoleForm: CreateRoleForm = {
  roleName: "",
  roleCategory: "",
  roleDescription: "",
  roleScope: "Global - Single Holder",
  requireTenure: false,
  tenureDurationValue: 24,
  tenureDurationUnit: "Years",
  canHoldMultipleRoles: false,
};

interface EditAssignmentForm {
  selectedRole: string;
  scope: "Band" | "Unit" | "Class" | "Church Wide" | "";
  startDate: string;
  endDate: string;
}

const initialEditAssignmentForm: EditAssignmentForm = {
  selectedRole: "",
  scope: "",
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
};

const leadershipRoles: LeadershipRole[] = [
  {
    id: "role-1",
    category: "SIC Leadership",
    roleName: "National Overseer",
    member: "Bishop Michael Thompson",
    scope: "Global",
    startDate: "2022-01-15",
    endDate: "2026-01-14",
    status: "Active",
  },
  {
    id: "role-2",
    category: "SIC Leadership",
    roleName: "Regional Pastor",
    member: "Pastor David Wilson",
    scope: "Global",
    startDate: "2023-03-20",
    endDate: "2025-03-19",
    status: "Due",
    endDateNote: "78 days left",
  },
  {
    id: "role-3",
    category: "SIC Leadership",
    roleName: "Church Secretary",
    member: "Sister Grace Adams",
    scope: "Global",
    startDate: "2021-06-10",
    endDate: "2024-12-31",
    status: "Expired",
    endDateNote: "Expired 30 days ago",
  },
  {
    id: "role-4",
    category: "SIC Leadership",
    roleName: "Financial Secretary",
    member: "Not assigned",
    scope: "Global",
    startDate: "",
    endDate: "",
    status: "Vacant",
  },
  {
    id: "role-5",
    category: "SIC Leadership",
    roleName: "Youth Coordinator",
    member: "Brother John Smith",
    scope: "Global",
    startDate: "2023-09-01",
    endDate: "2025-08-31",
    status: "Active",
  },
  {
    id: "role-6",
    category: "Band Leadership",
    roleName: "Band Leader",
    roleContext: "Youth Band",
    member: "Brother James Parker",
    scope: "Contextual",
    startDate: "2023-01-15",
    endDate: "2025-01-14",
    status: "Active",
    endDateNote: "15 days left",
  },
  {
    id: "role-7",
    category: "Band Leadership",
    roleName: "Assistant Band Leader",
    roleContext: "Youth Band",
    member: "Sister Sarah Johnson",
    scope: "Contextual",
    startDate: "2023-06-01",
    endDate: "2025-05-31",
    status: "Active",
  },
  {
    id: "role-8",
    category: "Band Leadership",
    roleName: "Band Leader",
    roleContext: "Senior Band",
    member: "Not assigned",
    scope: "Contextual",
    startDate: "",
    endDate: "",
    status: "Vacant",
  },
  {
    id: "role-9",
    category: "Band Leadership",
    roleName: "Band Leader",
    roleContext: "Men Band",
    member: "Brother Thomas Lee",
    scope: "Contextual",
    startDate: "2022-03-10",
    endDate: "2024-12-25",
    status: "Expired",
    endDateNote: "Expired 6 days ago",
  },
  {
    id: "role-10",
    category: "Band Leadership",
    roleName: "Band Secretary",
    roleContext: "Women Band",
    member: "Sister Emily Davis",
    scope: "Contextual",
    startDate: "2023-08-15",
    endDate: "2025-02-28",
    status: "Due",
    endDateNote: "59 days left",
  },
  {
    id: "role-11",
    category: "Department Leadership",
    roleName: "Head of Unit",
    roleContext: "Teaching Unit",
    member: "Brother Matthew King",
    scope: "Contextual",
    startDate: "2023-01-15",
    endDate: "2025-01-14",
    status: "Due",
    endDateNote: "15 days left",
  },
  {
    id: "role-12",
    category: "Department Leadership",
    roleName: "Assistant Head",
    roleContext: "Teaching Unit",
    member: "Sister Rachel Adams",
    scope: "Contextual",
    startDate: "2023-06-01",
    endDate: "2025-05-31",
    status: "Active",
  },
  {
    id: "role-13",
    category: "Department Leadership",
    roleName: "Secretary",
    roleContext: "Teaching Unit",
    member: "Sister Grace Wilson",
    scope: "Contextual",
    startDate: "2022-09-10",
    endDate: "2024-12-31",
    status: "Expired",
    endDateNote: "Expired 1 days ago",
  },
  {
    id: "role-14",
    category: "Department Leadership",
    roleName: "Head of Unit",
    roleContext: "Media Unit",
    member: "Not assigned",
    scope: "Contextual",
    startDate: "",
    endDate: "",
    status: "Vacant",
  },
  {
    id: "role-15",
    category: "Department Leadership",
    roleName: "Head of Unit",
    roleContext: "Welfare Unit",
    member: "Brother David Chen",
    scope: "Contextual",
    startDate: "2022-11-01",
    endDate: "2025-10-31",
    status: "Active",
  },
  {
    id: "role-16",
    category: "Unit Leadership",
    roleName: "Prayer Unit Lead",
    member: "Bro. Timothy Gray",
    scope: "Local",
    startDate: "2024-01-01",
    endDate: "2026-09-15",
    status: "Active",
  },
  {
    id: "role-17",
    category: "Unit Leadership",
    roleName: "Evangelism Unit Lead",
    member: "Sis. Ruth Nwosu",
    scope: "District",
    startDate: "2023-12-01",
    endDate: "2026-06-05",
    status: "Due",
    endDateNote: "41 days left",
  },
  {
    id: "role-18",
    category: "Unit Leadership",
    roleName: "Ushering Unit Lead",
    member: "Bro. Peter Adams",
    scope: "Local",
    startDate: "2024-06-01",
    endDate: "2027-05-31",
    status: "Active",
  },
  {
    id: "role-19",
    category: "Unit Leadership",
    roleName: "Security Unit Lead",
    member: "Vacant",
    scope: "Local",
    startDate: "2026-02-10",
    endDate: "2027-02-09",
    status: "Vacant",
  },
  {
    id: "role-20",
    category: "Unit Leadership",
    roleName: "Sanitation Unit Lead",
    member: "Sis. Hilda Brooks",
    scope: "District",
    startDate: "2021-01-01",
    endDate: "2025-04-20",
    status: "Expired",
  },
  {
    id: "role-21",
    category: "Unit Leadership",
    roleName: "Welfare Unit Lead",
    member: "Bro. Jude Daniel",
    scope: "Local",
    startDate: "2024-07-01",
    endDate: "2026-12-15",
    status: "Active",
  },
  {
    id: "role-22",
    category: "Unit Leadership",
    roleName: "Logistics Unit Lead",
    member: "Sis. Anita Brown",
    scope: "Global",
    startDate: "2023-04-01",
    endDate: "2026-05-01",
    status: "Due",
    endDateNote: "6 days left",
  },
  {
    id: "role-23",
    category: "Class Leadership",
    roleName: "Pre-Youth Coordinator",
    member: "Sis. Linda Okafor",
    scope: "Local",
    startDate: "2024-01-05",
    endDate: "2026-11-20",
    status: "Active",
  },
  {
    id: "role-24",
    category: "Class Leadership",
    roleName: "Baptismal Facilitator",
    member: "Bro. Mark Peters",
    scope: "District",
    startDate: "2024-01-05",
    endDate: "2026-08-10",
    status: "Due",
  },
  {
    id: "role-25",
    category: "Class Leadership",
    roleName: "ETS Mentor Lead",
    member: "Sis. Sharon Lee",
    scope: "Global",
    startDate: "2023-01-10",
    endDate: "2026-02-15",
    status: "Expired",
  },
  {
    id: "role-26",
    category: "Class Leadership",
    roleName: "Class Records Lead",
    member: "Vacant",
    scope: "Local",
    startDate: "2026-04-10",
    endDate: "2027-04-09",
    status: "Vacant",
  },
  {
    id: "role-27",
    category: "Committee Leadership",
    roleName: "Committee Chairman",
    roleContext: "Finance Committee",
    member: "Brother Robert Johnson",
    scope: "Contextual",
    startDate: "2023-02-01",
    endDate: "2026-01-31",
    status: "Active",
  },
  {
    id: "role-28",
    category: "Committee Leadership",
    roleName: "Committee Secretary",
    roleContext: "Events Committee",
    member: "Sister Linda Davis",
    scope: "Contextual",
    startDate: "2022-05-15",
    endDate: "2025-01-10",
    status: "Due",
    endDateNote: "10 days left",
  },
  {
    id: "role-29",
    category: "Committee Leadership",
    roleName: "Committee Chairman",
    roleContext: "Disciplinary Committee",
    member: "Not assigned",
    scope: "Contextual",
    startDate: "",
    endDate: "",
    status: "Vacant",
  },
  {
    id: "role-30",
    category: "Committee Leadership",
    roleName: "Committee Member",
    roleContext: "Building Committee",
    member: "Brother Charles Wilson",
    scope: "Contextual",
    startDate: "2021-11-20",
    endDate: "2024-11-19",
    status: "Expired",
    endDateNote: "Expired 42 days ago",
  },
];

const leadershipTabs: Array<{
  key: LeadershipTab;
  icon: ReactNode;
}> = [
  { key: "SIC Leadership", icon: <Crown className="h-4 w-4" /> },
  { key: "Band Leadership", icon: <Music className="h-4 w-4" /> },
  {
    key: "Department Leadership",
    icon: <Building2 className="h-4 w-4" />,
  },
  { key: "Unit Leadership", icon: <Briefcase className="h-4 w-4" /> },
  { key: "Class Leadership", icon: <GraduationCap className="h-4 w-4" /> },
  { key: "Committee Leadership", icon: <Users className="h-4 w-4" /> },
];

function formatDate(dateString: string) {
  if (!dateString) {
    return "-";
  }

  return new Date(dateString).toLocaleDateString("en-US");
}

function getDueLabel(endDate: string) {
  const now = new Date();
  const end = new Date(endDate);
  const diffMs = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return "Expired";
  }

  if (diffDays <= 90) {
    return `${diffDays} days left`;
  }

  return "Beyond 90 days";
}

function StatusBadge({ status }: { status: LeadershipStatus }) {
  const classes =
    status === "Active"
      ? "border-green-200 bg-green-50 text-green-700"
      : status === "Due"
        ? "border-orange-200 bg-orange-50 text-orange-700"
        : status === "Vacant"
          ? "border-slate-200 bg-slate-50 text-slate-600"
          : "border-red-200 bg-red-50 text-red-700";

  const icon =
    status === "Active" ? (
      <Check className="h-3.5 w-3.5" />
    ) : status === "Due" ? (
      <AlarmClock className="h-3.5 w-3.5" />
    ) : status === "Vacant" ? (
      <UserX className="h-3.5 w-3.5" />
    ) : (
      <ShieldAlert className="h-3.5 w-3.5" />
    );

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      {icon}
      {status}
    </span>
  );
}

function ScopePill({ scope }: { scope: ScopeType }) {
  const classes =
    scope === "Global"
      ? "border-purple-200 bg-purple-50 text-purple-700"
      : scope === "District"
        ? "border-blue-200 bg-blue-50 text-blue-700"
        : "border-teal-200 bg-teal-50 text-teal-700";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      {scope}
    </span>
  );
}

function OverviewCard({
  title,
  value,
  subtitle,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <Card className="rounded-xl border border-border shadow-sm ring-0">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{title}</p>
            <p className="mt-1 text-2xl leading-none font-semibold text-dark">
              {value}
            </p>
            <p className="mt-2 text-sm text-muted">{subtitle}</p>
          </div>
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconClass}`}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LeadershipPage() {
  const [activeTab, setActiveTab] = useState<LeadershipTab>("SIC Leadership");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | LeadershipStatus | "Due Soon"
  >("all");
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [createRoleForm, setCreateRoleForm] =
    useState<CreateRoleForm>(initialCreateRoleForm);
  const [showCreateRoleError, setShowCreateRoleError] = useState(false);
  const [selectedRole, setSelectedRole] = useState<LeadershipRole | null>(null);
  const [isEditAssignmentOpen, setIsEditAssignmentOpen] = useState(false);
  const [editAssignmentForm, setEditAssignmentForm] =
    useState<EditAssignmentForm>(initialEditAssignmentForm);
  const [showEditAssignmentError, setShowEditAssignmentError] = useState(false);

  const tabCounts = useMemo(() => {
    return leadershipTabs.reduce<Record<LeadershipTab, number>>((acc, tab) => {
      acc[tab.key] = leadershipRoles.filter(
        (role) => role.category === tab.key,
      ).length;
      return acc;
    }, {} as Record<LeadershipTab, number>);
  }, []);

  const dashboardStats = {
    active: 12,
    due: 6,
    vacant: 6,
    expired: 6,
  };

  const filteredRoles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return leadershipRoles.filter((role) => {
      const matchesTab = role.category === activeTab;
      const matchesSearch =
        !query ||
        role.roleName.toLowerCase().includes(query) ||
        role.member.toLowerCase().includes(query) ||
        role.scope.toLowerCase().includes(query) ||
        Boolean(role.roleContext?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "Due Soon"
            ? role.status === "Due"
            : role.status === statusFilter;

      return matchesTab && matchesSearch && matchesStatus;
    });
  }, [activeTab, searchQuery, statusFilter]);

  const activeTabTotal = tabCounts[activeTab];

  const isCreateRoleValid =
    createRoleForm.roleName.trim().length > 0 &&
    createRoleForm.roleCategory.length > 0;

  const isEditAssignmentValid =
    editAssignmentForm.selectedRole.trim().length > 0 &&
    editAssignmentForm.scope.length > 0 &&
    editAssignmentForm.startDate.length > 0 &&
    editAssignmentForm.endDate.length > 0;

  const openCreateRoleModal = () => {
    setCreateRoleForm(initialCreateRoleForm);
    setShowCreateRoleError(false);
    setIsCreateRoleOpen(true);
  };

  const closeCreateRoleModal = () => {
    setIsCreateRoleOpen(false);
    setShowCreateRoleError(false);
  };

  const openEditAssignmentModal = (role?: LeadershipRole) => {
    const today = new Date().toISOString().split("T")[0];

    setEditAssignmentForm({
      selectedRole: role?.roleName ?? "",
      scope:
        role?.scope === "Global"
          ? "Church Wide"
          : role?.scope === "District"
            ? "Band"
            : role?.scope === "Local"
              ? "Unit"
              : role?.scope === "Contextual"
                ? "Class"
                : "",
      startDate: role?.startDate || today,
      endDate: role?.endDate || "",
    });
    setShowEditAssignmentError(false);
    setIsEditAssignmentOpen(true);
  };

  const closeEditAssignmentModal = () => {
    setIsEditAssignmentOpen(false);
    setShowEditAssignmentError(false);
  };

  const handleCreateRoleSubmit = () => {
    if (!isCreateRoleValid) {
      setShowCreateRoleError(true);
      return;
    }

    setIsCreateRoleOpen(false);
    alert("Create Leadership Role flow is not fully wired yet.");
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-[#F7FAFF] p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Crown className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-dark">
                Leadership Consolidation
              </h1>
              <p className="mt-1 text-muted">
                Central governance and leadership structure
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCreateRoleModal}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark transition-colors hover:bg-[#F8FAFC]"
            >
              <Plus className="h-4 w-4" />
              Create Leadership Role
            </button>
            <button
              type="button"
              onClick={() => openEditAssignmentModal()}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary/90"
            >
              <UserPlus className="h-4 w-4" />
              Assign New Leader
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            title="Total Active Leaders"
            value={dashboardStats.active}
            subtitle="+5 this month"
            icon={<Check className="h-7 w-7 text-green-600" />}
            iconClass="bg-green-100"
          />
          <OverviewCard
            title="Roles Expiring Soon"
            value={dashboardStats.due}
            subtitle="Within 90 days"
            icon={<BadgeAlert className="h-7 w-7 text-orange-600" />}
            iconClass="bg-orange-100"
          />
          <OverviewCard
            title="Vacant Positions"
            value={dashboardStats.vacant}
            subtitle="Needs assignment"
            icon={<UserX className="h-7 w-7 text-slate-600" />}
            iconClass="bg-slate-100"
          />
          <OverviewCard
            title="Expired Positions"
            value={dashboardStats.expired}
            subtitle="Requires renewal"
            icon={<ShieldAlert className="h-7 w-7 text-red-600" />}
            iconClass="bg-red-100"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="w-full overflow-x-auto border-b border-border">
          <div className="inline-flex min-w-full">
            {leadershipTabs.map((tab) => {
              const isActive = activeTab === tab.key;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setOpenMenuId(null);
                    setIsFiltersOpen(false);
                  }}
                  className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-primary"
                      : "text-[#6B7A99] hover:text-dark"
                  }`}
                >
                  {tab.icon}
                  {tab.key}
                  <span className="rounded-md bg-bg px-1.5 py-0.5 text-xs text-primary">
                    {tabCounts[tab.key]}
                  </span>
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by role, member, or context..."
                className="h-11 w-full rounded-lg border border-border bg-white py-2 pr-4 pl-10 text-sm text-dark outline-none transition-colors placeholder:text-muted focus:border-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFiltersOpen((prev) => !prev)}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark transition-colors hover:bg-[#F8FAFC]"
              >
                <Filter className="h-4 w-4" />
                Filters
              </button>
              <button
                type="button"
                onClick={() => alert("Export flow is not wired yet.")}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark transition-colors hover:bg-[#F8FAFC]"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>

          {isFiltersOpen && (
            <div className="rounded-xl border border-border bg-[#F7F9FC] p-4">
              <label className="mb-2 block text-sm font-semibold text-dark">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "all" | LeadershipStatus | "Due Soon",
                  )
                }
                className="h-12 w-full max-w-105 rounded-xl border border-border bg-white px-4 text-sm text-dark outline-none transition-colors focus:border-primary"
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Due Soon">Due Soon</option>
                <option value="Expired">Expired</option>
                <option value="Vacant">Vacant</option>
              </select>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-230 border-separate border-spacing-0">
              <thead>
                <tr className="bg-[#F7F9FC] text-left">
                  <th className="rounded-l-md px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Role Name
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Assigned Member
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Scope
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Start Date
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    End Date
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Status
                  </th>
                  <th className="rounded-r-md px-4 py-3 text-xs font-semibold tracking-wide text-[#8B99B8] uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRoles.map((role) => (
                  <tr key={role.id} className="group">
                    <td className="border-b border-border px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5FF] text-primary">
                          <Crown className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-base font-semibold text-dark">
                            {role.roleName}
                          </span>
                          {role.roleContext && (
                            <span className="block text-xs text-muted">
                              {role.roleContext}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-border px-4 py-4 text-sm text-dark">
                      <span className="inline-flex items-center gap-2">
                        {role.status !== "Vacant" &&
                          role.member.toLowerCase() !== "not assigned" &&
                          role.member.toLowerCase() !== "vacant" && (
                            <User className="h-4 w-4 text-primary" />
                          )}
                        <span>{role.member}</span>
                      </span>
                    </td>
                    <td className="border-b border-border px-4 py-4">
                      <ScopePill scope={role.scope} />
                    </td>
                    <td className="border-b border-border px-4 py-4 text-sm text-dark">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#8B99B8]" />
                        {formatDate(role.startDate)}
                      </span>
                    </td>
                    <td className="border-b border-border px-4 py-4">
                      <div>
                        <p className="inline-flex items-center gap-2 text-sm text-dark">
                          <Calendar className="h-4 w-4 text-[#8B99B8]" />
                          {formatDate(role.endDate)}
                        </p>
                        {role.endDateNote && (
                          <p
                            className={`mt-1 text-sm ${
                              role.status === "Expired"
                                ? "text-red-600"
                                : "text-orange-600"
                            }`}
                          >
                            {role.endDateNote}
                          </p>
                        )}
                        {!role.endDateNote && role.status === "Due" && (
                          <p className="mt-1 text-sm text-orange-600">
                            {getDueLabel(role.endDate)}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="border-b border-border px-4 py-4">
                      <StatusBadge status={role.status} />
                    </td>
                    <td className="relative border-b border-border px-4 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === role.id ? null : role.id,
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted hover:text-dark"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>

                      {openMenuId === role.id && (
                        <div className="absolute right-4 z-20 mt-2 w-52 rounded-xl border border-border bg-white p-1.5 shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setSelectedRole(role);
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"
                          >
                            <Eye className="h-4 w-4 text-[#2A3550]" />
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              openEditAssignmentModal(role);
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"
                          >
                            <SquarePen className="h-4 w-4 text-[#2A3550]" />
                            Edit Assignment
                          </button>
                          {(role.status === "Due" ||
                            role.status === "Vacant" ||
                            role.status === "Expired") && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                openEditAssignmentModal(role);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-primary transition-colors hover:bg-[#F7F9FC]"
                            >
                              <Clock3 className="h-4 w-4" />
                              Renew Term
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              alert(`Remove role for ${role.roleName} is not wired yet.`);
                            }}
                            className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-border px-2.5 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove Role
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredRoles.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-[#FAFCFF] py-10 text-center">
              <p className="text-sm text-muted">
                No leadership entries match your search.
              </p>
            </div>
          )}

          {filteredRoles.length > 0 && (
            <p className="text-sm text-muted">
              Showing {filteredRoles.length} of {activeTabTotal} positions {activeTab.toLowerCase()}
            </p>
          )}
        </div>
      </div>

      {isCreateRoleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={closeCreateRoleModal}
          />

          <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-2xl leading-tight font-semibold text-dark">
                    Create Leadership Role
                  </h2>
                  <p className="text-sm text-muted">
                    Define a reusable leadership role template
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCreateRoleModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-[#F7F9FC] hover:text-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto px-5 py-6">
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                    1
                  </span>
                  <h3 className="text-lg font-semibold text-dark">Basic Information</h3>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Role Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createRoleForm.roleName}
                    onChange={(event) => {
                      setCreateRoleForm((prev) => ({
                        ...prev,
                        roleName: event.target.value,
                      }));
                      if (showCreateRoleError) {
                        setShowCreateRoleError(false);
                      }
                    }}
                    placeholder="e.g., Band Leader, Head of Unit, Class Teacher"
                    className="h-12 w-full rounded-xl border border-border px-4 text-sm text-dark outline-none transition-colors placeholder:text-muted focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Role Category <span className="text-red-500">*</span>
                  </label>

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {([
                      "SIC",
                      "Band",
                      "Department",
                      "Unit",
                      "Class",
                      "Committee",
                    ] as const).map((category) => {
                      const isActive = createRoleForm.roleCategory === category;
                      const icon =
                        category === "SIC" ? (
                          <Crown className="h-5 w-5 text-purple-600" />
                        ) : category === "Band" ? (
                          <Music className="h-5 w-5 text-blue-600" />
                        ) : category === "Department" ? (
                          <Building2 className="h-5 w-5 text-green-600" />
                        ) : category === "Unit" ? (
                          <Briefcase className="h-5 w-5 text-green-600" />
                        ) : category === "Class" ? (
                          <GraduationCap className="h-5 w-5 text-orange-600" />
                        ) : (
                          <Users className="h-5 w-5 text-pink-600" />
                        );

                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setCreateRoleForm((prev) => ({
                              ...prev,
                              roleCategory: category,
                            }));
                            if (showCreateRoleError) {
                              setShowCreateRoleError(false);
                            }
                          }}
                          className={`rounded-xl border px-4 py-4 text-left transition-colors ${
                            isActive
                              ? "border-primary bg-primary/10"
                              : "border-border bg-white hover:border-primary/50"
                          }`}
                        >
                          <div className="mb-2">{icon}</div>
                          <p className="text-sm font-semibold text-dark">{category}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Role Description <span className="text-muted">(Optional)</span>
                  </label>
                  <textarea
                    value={createRoleForm.roleDescription}
                    onChange={(event) => {
                      const nextValue = event.target.value.slice(0, 500);
                      setCreateRoleForm((prev) => ({
                        ...prev,
                        roleDescription: nextValue,
                      }));
                    }}
                    placeholder="Describe the responsibilities and expectations for this role..."
                    className="h-24 w-full resize-none rounded-xl border border-border px-4 py-3 text-sm text-dark outline-none transition-colors placeholder:text-muted focus:border-primary"
                  />
                  <p className="mt-1 text-right text-xs text-muted">
                    {createRoleForm.roleDescription.length} / 500 characters
                  </p>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                    2
                  </span>
                  <h3 className="text-lg font-semibold text-dark">Role Scope</h3>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      setCreateRoleForm((prev) => ({
                        ...prev,
                        roleScope: "Global - Single Holder",
                      }))
                    }
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      createRoleForm.roleScope === "Global - Single Holder"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-white"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`h-5 w-5 rounded-full border-2 ${
                          createRoleForm.roleScope === "Global - Single Holder"
                            ? "border-primary bg-primary"
                            : "border-[#2E3348]"
                        }`}
                      />
                      <Globe className="h-5 w-5 text-purple-600" />
                      <p className="text-base font-semibold text-dark">Global - Single Holder</p>
                    </div>
                    <p className="text-sm text-muted">
                      Only one person can hold this role across the entire organization. Perfect for positions like National Overseer, Church Secretary, or Regional Pastor.
                    </p>
                  </button>

                  {createRoleForm.roleScope === "Global - Single Holder" && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                      SIC roles enforce single assignment: Only one member can be assigned to this role at any time across the entire church.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCreateRoleForm((prev) => ({
                        ...prev,
                        roleScope: "Contextual - Per Band/Unit",
                      }))
                    }
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      createRoleForm.roleScope === "Contextual - Per Band/Unit"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-white"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`h-5 w-5 rounded-full border-2 ${
                          createRoleForm.roleScope === "Contextual - Per Band/Unit"
                            ? "border-primary bg-primary"
                            : "border-[#2E3348]"
                        }`}
                      />
                      <Layers3 className="h-5 w-5 text-primary" />
                      <p className="text-base font-semibold text-dark">Contextual - Per Band/Unit</p>
                    </div>
                    <p className="text-sm text-muted">
                      This role can be assigned to one person per band, unit, class, or committee. Perfect for Band Leader, Head of Unit, or Class Teacher where each context needs its own leader.
                    </p>
                  </button>

                  {createRoleForm.roleScope === "Contextual - Per Band/Unit" && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                      <p className="inline-flex items-start gap-2">
                        <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        Contextual roles require target selection: When assigning this role, you&apos;ll need to specify which band the person will lead.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                    3
                  </span>
                  <h3 className="text-lg font-semibold text-dark">Tenure and Permissions</h3>
                </div>

                <div className="rounded-xl border border-border px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-dark">Default Tenure Duration</p>
                      <p className="text-sm text-muted">Set a default term length for this role</p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCreateRoleForm((prev) => ({
                          ...prev,
                          requireTenure: !prev.requireTenure,
                        }))
                      }
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                        createRoleForm.requireTenure ? "bg-primary" : "bg-[#D2D8E3]"
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                          createRoleForm.requireTenure
                            ? "translate-x-7"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {createRoleForm.requireTenure ? (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                      <div>
                        <label className="mb-1 block text-sm font-semibold text-dark">Duration</label>
                        <input
                          type="number"
                          min={1}
                          value={createRoleForm.tenureDurationValue}
                          onChange={(event) =>
                            setCreateRoleForm((prev) => ({
                              ...prev,
                              tenureDurationValue: Math.max(
                                1,
                                Number(event.target.value) || 1,
                              ),
                            }))
                          }
                          className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-dark">Unit</label>
                        <select
                          value={createRoleForm.tenureDurationUnit}
                          onChange={(event) =>
                            setCreateRoleForm((prev) => ({
                              ...prev,
                              tenureDurationUnit: event.target.value as
                                | "Months"
                                | "Years",
                            }))
                          }
                          className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                        >
                          <option value="Years">Years</option>
                          <option value="Months">Months</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 rounded-lg border border-border bg-[#F8FAFC] px-3 py-3 text-sm text-[#4C5A72]">
                      <p className="inline-flex items-start gap-2">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                        No tenure duration required. Assignments will have no automatic expiry date.
                      </p>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-border px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-dark">Can Hold Multiple Roles</p>
                      <p className="text-sm text-muted">
                        {createRoleForm.canHoldMultipleRoles
                          ? "Members can hold this role while serving in other leadership positions"
                          : "Members must be dedicated to this single leadership role"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCreateRoleForm((prev) => ({
                          ...prev,
                          canHoldMultipleRoles: !prev.canHoldMultipleRoles,
                        }))
                      }
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                        createRoleForm.canHoldMultipleRoles
                          ? "bg-primary"
                          : "bg-[#D2D8E3]"
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                          createRoleForm.canHoldMultipleRoles
                            ? "translate-x-7"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {createRoleForm.canHoldMultipleRoles && (
                    <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 px-3 py-3 text-sm text-[#9A3412]">
                      <p className="inline-flex items-start gap-2">
                        <BadgeAlert className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                        Multiple role assignment enabled: When assigning this role, the system will allow members who already hold other leadership positions. Ensure this aligns with your church&apos;s governance policies.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="border-t border-border bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeCreateRoleModal}
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold text-dark transition-colors hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateRoleSubmit}
                  className={`inline-flex h-10 items-center rounded-lg px-5 text-sm font-semibold text-white transition-colors ${
                    isCreateRoleValid
                      ? "bg-primary hover:bg-primary/90"
                      : "bg-primary/40"
                  }`}
                >
                  Create Role
                </button>
              </div>

              {showCreateRoleError && (
                <p className="mt-3 text-sm text-red-600">
                  Please fill in all required fields correctly
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setSelectedRole(null)}
          />

          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-dark">
                    Leadership Position Details
                  </h2>
                  <p className="text-sm text-muted">
                    {selectedRole.category}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-[#F7F9FC] hover:text-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto px-5 py-6">
              <section className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-[#8B99B8]">
                  Role Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Role Name
                    </p>
                    <p className="mt-2 text-base font-semibold text-dark">
                      {selectedRole.roleName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Category
                    </p>
                    <div className="mt-2">
                      <span className="inline-block rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
                        {selectedRole.category.replace(" Leadership", "")}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Scope
                    </p>
                    <div className="mt-2">
                      <ScopePill scope={selectedRole.scope} />
                    </div>
                  </div>

                  {selectedRole.roleContext && (
                    <div>
                      <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                        Context
                      </p>
                      <p className="mt-2 text-base text-dark">
                        {selectedRole.roleContext}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-[#8B99B8]">
                  Assignment Information
                </h3>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Assigned Member
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-dark">
                          {selectedRole.member}
                        </p>
                        {selectedRole.status !== "Vacant" &&
                          selectedRole.member.toLowerCase() !== "not assigned" &&
                          selectedRole.member.toLowerCase() !== "vacant" && (
                            <p className="text-xs text-muted">Current Leader</p>
                          )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Status
                    </p>
                    <div className="mt-3">
                      <StatusBadge status={selectedRole.status} />
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-[#8B99B8]">
                  Tenure Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Start Date
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#8B99B8]" />
                      <p className="text-base text-dark">
                        {selectedRole.startDate
                          ? formatDate(selectedRole.startDate)
                          : "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      End Date
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#8B99B8]" />
                      <p className="text-base text-dark">
                        {selectedRole.endDate
                          ? formatDate(selectedRole.endDate)
                          : "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedRole.startDate && selectedRole.endDate && (
                  <div className="rounded-xl border border-border bg-[#F8FAFC] p-4">
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Tenure Duration
                    </p>
                    <p className="mt-2 text-base font-medium text-dark">
                      {(() => {
                        const start = new Date(selectedRole.startDate);
                        const end = new Date(selectedRole.endDate);
                        const diffMs = end.getTime() - start.getTime();
                        const days = Math.ceil(
                          diffMs / (1000 * 60 * 60 * 24)
                        );
                        const years = Math.floor(days / 365);
                        const months = Math.floor((days % 365) / 30);

                        if (years > 0) {
                          return `${years} year${years !== 1 ? "s" : ""}${
                            months > 0
                              ? ` ${months} month${months !== 1 ? "s" : ""}`
                              : ""
                          } (${days} days)`;
                        }
                        return `${months} month${months !== 1 ? "s" : ""} (${days} days)`;
                      })()}
                    </p>
                  </div>
                )}

                {selectedRole.endDate && (
                  <div className="rounded-xl border border-border bg-[#F8FAFC] p-4">
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                      Time Until Expiry
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Clock3
                        className={`h-5 w-5 ${
                          selectedRole.status === "Active"
                            ? "text-green-600"
                            : selectedRole.status === "Due"
                              ? "text-orange-600"
                              : "text-red-600"
                        }`}
                      />
                      <p
                        className={`text-base font-semibold ${
                          selectedRole.status === "Active"
                            ? "text-green-600"
                            : selectedRole.status === "Due"
                              ? "text-orange-600"
                              : "text-red-600"
                        }`}
                      >
                        {selectedRole.endDateNote || getDueLabel(selectedRole.endDate)}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>

            <div className="border-t border-border bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole(null)}
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold text-dark transition-colors hover:bg-[#F8FAFC]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole(null);
                    openEditAssignmentModal(selectedRole ?? undefined);
                  }}
                  className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                >
                  Edit Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isEditAssignmentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={closeEditAssignmentModal}
          />

          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-dark">
                    Assign Leadership Role
                  </h2>
                  <p className="text-sm text-muted">
                    Assign a leadership position with scope and duration
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeEditAssignmentModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-[#F7F9FC] hover:text-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto px-5 py-6">
              {selectedRole ? (
                <div className="flex items-center gap-4 rounded-xl border border-border bg-[#F8FAFC] p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-base font-semibold text-primary">
                    {selectedRole.member
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-semibold text-dark">
                      {selectedRole.member}
                    </p>
                    <p className="text-xs text-muted">BCM1004</p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    {selectedRole.status !== "Vacant" && (
                      <>
                        <span className="inline-block rounded-md bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
                          {selectedRole.roleName}
                        </span>
                        <span className="text-xs text-muted">Current Roles</span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-[#F8FAFC] p-4 text-sm text-muted">
                  Start a new leadership assignment by choosing a role, scope,
                  and dates below.
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Leadership Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={editAssignmentForm.selectedRole}
                    onChange={(event) => {
                      setEditAssignmentForm((prev) => ({
                        ...prev,
                        selectedRole: event.target.value,
                      }));
                      if (showEditAssignmentError) {
                        setShowEditAssignmentError(false);
                      }
                    }}
                    className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm text-dark outline-none transition-colors focus:border-primary"
                  >
                    <option value="">-- Select a role --</option>
                    <optgroup label="Executive">
                      <option value="President">President - Overall leadership and direction</option>
                      <option value="Vice President">Vice President - Assists president and covers absences</option>
                      <option value="General Secretary">General Secretary - Records and documentation</option>
                      <option value="Assistant Secretary">Assistant Secretary - Supports general secretary</option>
                      <option value="Treasurer">Treasurer - Financial management</option>
                      <option value="Financial Secretary">Financial Secretary - Financial records and reporting</option>
                    </optgroup>
                    <optgroup label="Coordinator">
                      <option value="Band Coordinator">Band Coordinator - Oversees band activities</option>
                      <option value="Unit Coordinator">Unit Coordinator - Manages unit operations</option>
                      <option value="Class Coordinator">Class Coordinator - Coordinates class activities</option>
                      <option value="Program Coordinator">Program Coordinator - Plans and executes programs</option>
                    </optgroup>
                    <optgroup label="Officer">
                      <option value="Welfare Officer">Welfare Officer - Member care and wellbeing</option>
                      <option value="Protocol Officer">Protocol Officer - Event protocol and logistics</option>
                      <option value="Media Officer">Media Officer - Communication and publicity</option>
                      <option value="Outreach Officer">Outreach Officer - Evangelism and outreach</option>
                    </optgroup>
                    <optgroup label="Assistant">
                      <option value="Assistant Coordinator">Assistant Coordinator - Supports coordinators</option>
                      <option value="Assistant Welfare Officer">Assistant Welfare Officer - Supports welfare activities</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-dark">
                    Scope <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {(["Band", "Unit", "Class", "Church Wide"] as const).map(
                      (scopeOption) => {
                        const isActive = editAssignmentForm.scope === scopeOption;
                        const icon =
                          scopeOption === "Band" ? (
                            <Music className="h-5 w-5 text-blue-600" />
                          ) : scopeOption === "Unit" ? (
                            <Briefcase className="h-5 w-5 text-green-600" />
                          ) : scopeOption === "Class" ? (
                            <GraduationCap className="h-5 w-5 text-orange-600" />
                          ) : (
                            <Globe className="h-5 w-5 text-purple-600" />
                          );
                        const description =
                          scopeOption === "Band"
                            ? "Leadership role within a specific band"
                            : scopeOption === "Unit"
                              ? "Leadership role within a ministry unit"
                              : scopeOption === "Class"
                                ? "Leadership role for a specific class"
                                : "Church-wide leadership role";

                        return (
                          <button
                            key={scopeOption}
                            type="button"
                            onClick={() => {
                              setEditAssignmentForm((prev) => ({
                                ...prev,
                                scope: scopeOption,
                              }));
                              if (showEditAssignmentError) {
                                setShowEditAssignmentError(false);
                              }
                            }}
                            className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                              isActive
                                ? "border-primary bg-primary/10"
                                : "border-border bg-white hover:border-primary/50"
                            }`}
                          >
                            <div className="mb-1">{icon}</div>
                            <p className="text-xs font-semibold text-dark">
                              {scopeOption}
                            </p>
                            <p className="text-xs text-muted">{description}</p>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-dark">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={editAssignmentForm.startDate}
                      onChange={(event) => {
                        setEditAssignmentForm((prev) => ({
                          ...prev,
                          startDate: event.target.value,
                        }));
                        if (showEditAssignmentError) {
                          setShowEditAssignmentError(false);
                        }
                      }}
                      className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm text-dark outline-none transition-colors focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-dark">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={editAssignmentForm.endDate}
                      onChange={(event) => {
                        setEditAssignmentForm((prev) => ({
                          ...prev,
                          endDate: event.target.value,
                        }));
                        if (showEditAssignmentError) {
                          setShowEditAssignmentError(false);
                        }
                      }}
                      placeholder="yyyy-mm-dd"
                      className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm text-dark outline-none transition-colors focus:border-primary"
                    />
                    <p className="mt-1 text-xs text-muted">
                      Leadership roles typically last 1-2 years
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-[#F8FAFC] p-4">
                  <div className="mb-3 flex items-start gap-2">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <p className="text-base font-semibold text-dark">
                      Important Notes
                    </p>
                  </div>
                  <ul className="space-y-2 text-sm text-muted">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Leadership roles are typically renewed annually or bi-annually</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Members will be notified before their role expires</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Multiple roles can be assigned to the same member</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Role assignments can be extended before expiry</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="border-t border-border bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeEditAssignmentModal}
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold text-dark transition-colors hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isEditAssignmentValid) {
                      setShowEditAssignmentError(true);
                      return;
                    }

                    closeEditAssignmentModal();
                    alert("Assign leadership role flow is not fully wired yet.");
                  }}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-colors ${
                    isEditAssignmentValid
                      ? "bg-primary hover:bg-primary/90"
                      : "bg-primary/40"
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  Assign Leadership Role
                </button>
              </div>

              {showEditAssignmentError && (
                <p className="mt-3 text-sm text-red-600">
                  Please fill in all required fields
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
