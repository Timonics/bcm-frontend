"use client";

/**
 * page.tsx — Leadership Management
 *
 * Subpages:
 *  - Assignments (default) — assignment list grouped by category tabs
 *    + Assign modal + Edit / End-assignment actions on rows.
 *  - Roles — list of role templates with create/edit/delete.
 *
 * Top-right Export button downloads a CSV via /leadership/export.
 */

import { useState } from "react";
import {
  Crown,
  Users,
  Clock,
  Search,
  Download,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  UserX,
  Plus,
  Edit,
  Trash2,
  Briefcase,
} from "lucide-react";
import {
  useLeadership,
  LEADERSHIP_CATEGORIES,
  LEADERSHIP_SCOPE_ENTITIES,
  LeadershipFilters,
} from "@/hooks/useLeadership";
import type {
  LeadershipAssignmentResponseDto,
  LeadershipRoleResponseDto,
  LeadershipCategory,
  LeadershipAssignmentStatus,
  LeadershipAssignmentEndReason,
} from "@/types/leadership-api.types";
import AssignLeadershipModal from "@/components/dashboard/leadership/AssignLeadershipModal";
import LeadershipRoleFormModal from "@/components/dashboard/leadership/LeadershipRoleFormModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

type Subpage = "assignments" | "roles";

type LeadershipTab =
  | "SIC"
  | "Band"
  | "Unit"
  | "Class"
  | "Committee"
  | "Department";

const TAB_CATEGORY: Record<LeadershipTab, LeadershipCategory> = {
  SIC: "SIC",
  Band: "BAND",
  Unit: "UNIT",
  Class: "CLASS",
  Committee: "COMMITTEE",
  Department: "DEPARTMENT",
};

const statusBadgeClass: Record<string, string> = {
  Active: "bg-green-50 text-green-700 border-green-200",
  Due: "bg-orange-50 text-orange-700 border-orange-200",
  Expired: "bg-red-50 text-red-700 border-red-200",
  Vacant: "bg-slate-50 text-slate-600 border-slate-200",
  Inactive: "bg-slate-50 text-slate-600 border-slate-200",
};

const statusBadgeIcon: Record<string, React.ReactNode> = {
  Active: <CheckCircle className="w-3 h-3" />,
  Due: <Clock className="w-3 h-3" />,
  Expired: <ShieldAlert className="w-3 h-3" />,
  Vacant: <UserX className="w-3 h-3" />,
  Inactive: <UserX className="w-3 h-3" />,
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function LeadershipPage() {
  const [subpage, setSubpage] = useState<Subpage>("assignments");
  const [tab, setTab] = useState<LeadershipTab>("SIC");
  const [assignOpen, setAssignOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<LeadershipAssignmentResponseDto | null>(null);
  const [confirmEndAssignment, setConfirmEndAssignment] =
    useState<LeadershipAssignmentResponseDto | null>(null);
  const [editingRole, setEditingRole] =
    useState<LeadershipRoleResponseDto | null>(null);
  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [pendingRoleDelete, setPendingRoleDelete] =
    useState<LeadershipRoleResponseDto | null>(null);

  const {
      assignments,
      isLoading,
      overview,
      roles,
      rolesLoading,
      filters,
      setFilters,
      clearFilters,
      activeFilterCount,
      exportAssignments,
      deleteAssignment,
      isDeletingAssignment,
      deleteRole,
      isDeletingRole,
    } = useLeadership();

    const filteredAssignments = assignments.filter(
        (a) => a.role?.category === TAB_CATEGORY[tab],
      );

  const tabs: { id: LeadershipTab; label: string; icon: React.ReactNode }[] = [
    { id: "SIC", label: "SIC", icon: <Crown className="w-4 h-4" /> },
    { id: "Band", label: "Bands", icon: <Users className="w-4 h-4" /> },
    { id: "Department", label: "Departments", icon: <Briefcase className="w-4 h-4" /> },
    { id: "Unit", label: "Units", icon: <Users className="w-4 h-4" /> },
    { id: "Class", label: "Classes", icon: <Users className="w-4 h-4" /> },
    { id: "Committee", label: "Committees", icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <Crown className="w-6 h-6 text-primary" />
            Leadership Management
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Manage leadership roles, assignments, and tenure tracking
          </p>
        </div>
        <div className="flex gap-2">
          {subpage === "assignments" && (
            <button
              onClick={() => setAssignOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              <Plus className="w-4 h-4" />
              Assign Leadership
            </button>
          )}
          {subpage === "roles" && (
            <button
              onClick={() => setCreateRoleOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              <Plus className="w-4 h-4" />
              New Role
            </button>
          )}
          {subpage === "assignments" && (
            <button
              onClick={() => exportAssignments()}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Crown className="w-5 h-5 text-primary mb-2" />
          <p className="text-xs text-[#8F9BB3]">Active Leaders</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.totalActiveLeaders}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Clock className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Expiring Soon</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.rolesExpiringSoon}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <UserX className="w-5 h-5 text-slate-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Vacant Positions</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.vacantPositions}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <ShieldAlert className="w-5 h-5 text-red-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Expired Positions</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.expiredPositions}
          </p>
        </article>
      </div>

      {/* Subpage toggle */}
      <div className="border-b border-[#EDF1F7] flex gap-6">
        {(["assignments", "roles"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSubpage(s)}
            className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px capitalize ${
              subpage === s
                ? "border-primary text-primary"
                : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* ─── ASSIGNMENTS ─── */}
      {subpage === "assignments" && (
        <>
          {/* Category tabs */}
          <div className="border-b border-[#EDF1F7] flex flex-wrap gap-4">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px inline-flex items-center gap-2 ${
                  tab === t.id
                    ? "border-primary text-primary"
                    : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex flex-wrap items-center gap-3">
            <label className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
              <input
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                placeholder="Search assignments..."
                className="w-full pl-10 pr-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </label>
            <select
              value={filters.scopeEntity}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  scopeEntity: e.target.value as any,
                })
              }
              className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="all">All scopes</option>
              {LEADERSHIP_SCOPE_ENTITIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <select
              value={filters.leadershipStatus}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  leadershipStatus: e.target.value as any,
                })
              }
              className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="acting">Acting</option>
              <option value="ended">Ended</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={filters.statusBadge}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  statusBadge: e.target.value as any,
                })
              }
              className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="all">All flags</option>
              <option value="Active">Active</option>
              <option value="Due">Due</option>
              <option value="Expired">Expired</option>
              <option value="Vacant">Vacant</option>
              <option value="Inactive">Inactive</option>
            </select>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-sm text-[#8F9BB3] hover:text-[#222B45]"
              >
                Clear ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
            {isLoading ? (
              <div className="p-8 text-center text-[#8F9BB3]">
                Loading assignments...
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="p-8 text-center text-[#8F9BB3]">
                <Crown className="w-12 h-12 mx-auto mb-3" />
                <p>
                  No leadership assignments found for this category
                </p>
                <button
                  onClick={() => setAssignOpen(true)}
                  className="mt-3 text-sm text-primary hover:underline"
                >
                  Assign a leader
                </button>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Member
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Scope
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Tenure
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                      Days Left
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[#8F9BB3]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssignments.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-[#EDF1F7] last:border-0"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#222B45]">
                          {a.role?.name ?? "—"}
                        </p>
                        <p className="text-xs text-[#8F9BB3] capitalize">
                          {a.role?.category}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#222B45]">
                          {a.memberName}
                        </p>
                        {a.memberEmail && (
                          <p className="text-xs text-[#8F9BB3]">
                            {a.memberEmail}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <p>{a.scopeEntity.replace("_", " ").toLowerCase()}</p>
                        {a.scopeName && (
                          <p className="text-xs text-[#8F9BB3]">
                            {a.scopeName}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <p>
                          {formatDate(a.startDate)} →{" "}
                          {formatDate(a.endDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                            statusBadgeClass[a.statusBadge] ??
                            "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          {statusBadgeIcon[a.statusBadge]}
                          {a.statusBadge}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {a.daysUntilExpiry > 0
                          ? `${a.daysUntilExpiry} days`
                          : a.daysUntilExpiry === 0
                            ? "Today"
                            : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => setEditingAssignment(a)}
                            className="p-1.5 text-[#8F9BB3] hover:text-primary"
                            aria-label="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmEndAssignment(a)}
                            className="p-1.5 text-[#8F9BB3] hover:text-red-600"
                            aria-label="End assignment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ─── ROLES ─── */}
      {subpage === "roles" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          {rolesLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              Loading roles...
            </div>
          ) : roles.length === 0 ? (
            <div className="p-12 text-center text-[#8F9BB3]">
              <Crown className="w-12 h-12 mx-auto mb-3" />
              <p className="font-medium text-[#222B45]">No role templates</p>
              <p className="text-sm mt-1">
                Create one to start assigning leadership positions.
              </p>
              <button
                onClick={() => setCreateRoleOpen(true)}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg inline-flex items-center gap-2 hover:bg-primary/90"
              >
                <Plus className="w-4 h-4" /> Create first role
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Scope
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Tenure
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Active
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#8F9BB3]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-[#EDF1F7] last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#222B45]">{r.name}</p>
                      {r.description && (
                        <p className="text-xs text-[#8F9BB3] line-clamp-1">
                          {r.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 border-blue-200">
                        {r.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm capitalize">
                      {r.scopeType}
                      {r.singleHolder && (
                        <span className="ml-2 text-xs text-[#8F9BB3]">
                          (single)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {r.requiresTenure ? `${r.defaultTenureMonths ?? "—"} mo` : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {r.activeAssignments ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => setEditingRole(r)}
                          className="p-1.5 text-[#8F9BB3] hover:text-primary"
                          aria-label="Edit role"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setPendingRoleDelete(r)}
                          className="p-1.5 text-[#8F9BB3] hover:text-red-600"
                          aria-label="Delete role"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ─── Modals ─── */}
      <AssignLeadershipModal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        defaultCategory={TAB_CATEGORY[tab]}
      />

      <AssignLeadershipModal
        isOpen={!!editingAssignment}
        onClose={() => setEditingAssignment(null)}
        defaultCategory={editingAssignment?.role?.category}
        defaultRole={
          editingAssignment?.role
            ? ({
                id: editingAssignment.role.id,
                name: editingAssignment.role.name,
                category: editingAssignment.role.category,
                scopeType:
                  editingAssignment.role.scopeType ?? "contextual",
              } as LeadershipRoleResponseDto)
            : null
        }
      />

      <LeadershipRoleFormModal
        isOpen={createRoleOpen}
        onClose={() => setCreateRoleOpen(false)}
        role={null}
      />
      <LeadershipRoleFormModal
        isOpen={!!editingRole}
        onClose={() => setEditingRole(null)}
        role={editingRole}
      />

      <ConfirmDialog
        isOpen={!!confirmEndAssignment}
        onClose={() => setConfirmEndAssignment(null)}
        isLoading={isDeletingAssignment}
        title={`End assignment for ${confirmEndAssignment?.memberName ?? "this member"}?`}
        description="This permanently removes the leadership assignment. The role template is kept."
        confirmLabel="End Assignment"
        onConfirm={async () => {
          if (!confirmEndAssignment) return;
          await deleteAssignment(confirmEndAssignment.id);
          setConfirmEndAssignment(null);
        }}
      />

      <ConfirmDialog
        isOpen={!!pendingRoleDelete}
        onClose={() => setPendingRoleDelete(null)}
        isLoading={isDeletingRole}
        title={`Delete role "${pendingRoleDelete?.name ?? ""}"?`}
        description="This is a superadmin-only action. Active assignments under this role will block deletion."
        confirmLabel="Delete Role"
        onConfirm={async () => {
          if (!pendingRoleDelete) return;
          await deleteRole(pendingRoleDelete.id);
          setPendingRoleDelete(null);
        }}
      />
    </div>
  );
}
