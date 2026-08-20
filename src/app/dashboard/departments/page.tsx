"use client";

/**
 * page.tsx — Department Management (list)
 *
 * Grid + list views of all departments.
 * Per-card actions:
 *  - View   → /dashboard/departments/{id}
 *  - Edit   → opens DepartmentFormModal (live PATCH)
 *  - Delete → opens ConfirmDialog (superadmin only)
 */

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Search,
  Plus,
  Users,
  Grid3x3,
  List,
  Eye,
  SquarePen,
  Archive,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useDepartments } from "@/hooks/useDepartments";
import { DepartmentsService } from "@/services/departments.service";
import type {
  DepartmentDetailResponseDto,
  DepartmentOverviewResponseDto,
} from "@/types/departments-api.types";
import DepartmentFormModal from "@/components/dashboard/departments/DepartmentFormModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { queryKeys } from "@/lib/query-keys";

const categoryClass: Record<string, string> = {
  Ministry: "bg-blue-50 text-blue-700 border-blue-200",
  Administrative: "bg-purple-50 text-purple-700 border-purple-200",
  Support: "bg-amber-50 text-amber-700 border-amber-200",
  Outreach: "bg-green-50 text-green-700 border-green-200",
};

const statusClass = {
  active: "bg-green-50 text-green-700 border-green-200",
  archived: "bg-slate-50 text-slate-600 border-slate-200",
} as const;

export default function DepartmentsPage() {
  const {
    departments,
    stats,
    isLoading,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    deleteDepartment,
    isDeleting,
  } = useDepartments();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<DepartmentOverviewResponseDto | null>(null);

  const editingDetail = useQuery<DepartmentDetailResponseDto | null>({
    queryKey: editingId
      ? queryKeys.departments.detail(editingId)
      : ["departments", "noop"],
    queryFn: () =>
      editingId
        ? DepartmentsService.getDepartmentById(editingId)
        : Promise.resolve(null),
    enabled: !!editingId,
  });

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-primary" />
            Department Management
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Manage all church departments and their operations
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          New Department
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Briefcase className="w-5 h-5 text-primary mb-2" />
          <p className="text-xs text-[#8F9BB3]">Total Departments</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.totalDepartments}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <CheckCircle className="w-5 h-5 text-green-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Active</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.activeDepartments}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Grid3x3 className="w-5 h-5 text-blue-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Total Units</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.totalUnits}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <AlertTriangle className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">With Alerts</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.withAlerts}
          </p>
        </article>
      </div>

      <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value })
            }
            placeholder="Search departments..."
            className="w-full pl-10 pr-3 py-2 border border-[#EDF1F7] rounded-lg"
          />
        </label>
        <select
          value={filters.status}
          onChange={(e) =>
            setFilters({ ...filters, status: e.target.value as any })
          }
          className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
        >
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={filters.category}
          onChange={(e) =>
            setFilters({ ...filters, category: e.target.value as any })
          }
          className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
        >
          <option value="all">All categories</option>
          <option value="Ministry">Ministry</option>
          <option value="Administrative">Administrative</option>
          <option value="Support">Support</option>
          <option value="Outreach">Outreach</option>
        </select>
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="px-3 py-2 text-sm text-[#8F9BB3] hover:text-[#222B45]"
          >
            Clear ({activeFilterCount})
          </button>
        )}
        <div className="flex gap-1 ml-auto">
          <button
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-2 rounded ${viewMode === "grid" ? "bg-primary text-white" : "text-[#8F9BB3]"}`}
          >
            <Grid3x3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`p-2 rounded ${viewMode === "list" ? "bg-primary text-white" : "text-[#8F9BB3]"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="text-center py-12 text-[#8F9BB3]">
          Loading departments...
        </div>
      )}

      {!isLoading && departments.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-[#EDF1F7]">
          <Briefcase className="w-12 h-12 text-[#8F9BB3] mx-auto mb-3" />
          <p className="text-[222B45] font-medium">No departments found</p>
          <p className="text-sm text-[#8F9BB3] mt-1">
            {activeFilterCount > 0
              ? "Try clearing filters"
              : "Create your first department to get started"}
          </p>
        </div>
      )}

      {!isLoading && viewMode === "grid" && departments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((d) => (
            <article
              key={d.id}
              className="bg-white rounded-xl border border-[#EDF1F7] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#222B45]">{d.name}</h3>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                    categoryClass[d.category] ||
                    "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {d.category}
                </span>
              </div>

              {d.description && (
                <p className="text-sm text-[#8F9BB3] mt-3 line-clamp-2">
                  {d.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 mt-4 text-center">
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Members</p>
                  <p className="text-lg font-semibold">{d.totalMembers}</p>
                </div>
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Units</p>
                  <p className="text-lg font-semibold">{d.unitsCount}</p>
                </div>
              </div>

              {d.headOfDepartment && (
                <p className="text-xs text-[#8F9BB3] mt-3">
                  Head: <span className="font-medium">{d.headOfDepartment}</span>
                </p>
              )}

              <div className="flex items-center gap-2 mt-4">
                <Link
                  href={`/dashboard/departments/${d.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => setEditingId(d.id)}
                  className="px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] inline-flex items-center gap-1"
                  aria-label={`Edit ${d.name}`}
                >
                  <SquarePen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(d)}
                  className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 inline-flex items-center gap-1"
                  aria-label={`Delete ${d.name}`}
                >
                  <Archive className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && viewMode === "list" && departments.length > 0 && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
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
                  Head
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Members
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-[#8F9BB3]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr
                  key={d.id}
                  className="border-b border-[#EDF1F7] last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/departments/${d.id}`}
                      className="font-medium text-[#222B45] hover:text-primary"
                    >
                      {d.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                        categoryClass[d.category] || ""
                      }`}
                    >
                      {d.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {d.headOfDepartment || "—"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {d.totalMembers} ({d.unitsCount} units)
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${
                        statusClass[d.status]
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link
                        href={`/dashboard/departments/${d.id}`}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setEditingId(d.id)}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="Edit"
                      >
                        <SquarePen className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPendingDelete(d)}
                        className="p-1.5 text-[#8F9BB3] hover:text-red-600"
                        aria-label="Delete"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DepartmentFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        department={null}
      />

      <DepartmentFormModal
        isOpen={!!editingId}
        onClose={() => setEditingId(null)}
        department={editingDetail.data ?? null}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        isLoading={isDeleting}
        title={`Delete department "${pendingDelete?.name ?? ""}"?`}
        description="This is a superadmin-only action. The department and all unit memberships will be removed."
        confirmLabel="Delete Department"
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteDepartment(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
