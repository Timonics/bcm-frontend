"use client";

/**
 * page.tsx — Unit Management (list)
 */

import { useState } from "react";
import Link from "next/link";
import {
  Grid3x3,
  Search,
  Plus,
  Users,
  CheckCircle,
  AlertTriangle,
  Archive,
  Eye,
  SquarePen,
  List,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useUnits } from "@/hooks/useUnits";
import { UnitsService } from "@/services/units.service";
import type {
  UnitDetailResponseDto,
  UnitOverviewResponseDto,
} from "@/types/units-api.types";
import UnitFormModal from "@/components/dashboard/units/UnitFormModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import CreateUnitModal from "@/components/dashboard/units/CreateUnitModal";
import { queryKeys } from "@/lib/query-keys";

const statusClass = {
  active: "bg-green-50 text-green-700 border-green-200",
  archived: "bg-slate-50 text-slate-600 border-slate-200",
} as const;

export default function UnitsPage() {
  const {
    units,
    stats,
    isLoading,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    deleteUnit,
    isDeleting,
  } = useUnits();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<UnitOverviewResponseDto | null>(null);

  const editingDetail = useQuery<UnitDetailResponseDto | null>({
    queryKey: editingId ? queryKeys.units.detail(editingId) : ["units", "noop"],
    queryFn: () =>
      editingId ? UnitsService.getUnitById(editingId) : Promise.resolve(null),
    enabled: !!editingId,
  });

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <Grid3x3 className="w-6 h-6 text-primary" />
            Unit Management
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Manage all church units and their operations
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          New Unit
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Grid3x3 className="w-5 h-5 text-primary mb-2" />
          <p className="text-xs text-[#8F9BB3]">Total Units</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.totalUnits}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <CheckCircle className="w-5 h-5 text-green-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Active Units</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.activeUnits}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Users className="w-5 h-5 text-blue-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Total Members</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.totalMembers}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <AlertTriangle className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Leadership Alerts</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.leadershipAlerts}
          </p>
        </article>
      </div>

      <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search units..."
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
          Loading units...
        </div>
      )}

      {!isLoading && units.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-[#EDF1F7]">
          <Grid3x3 className="w-12 h-12 text-[#8F9BB3] mx-auto mb-3" />
          <p className="text-[#222B45] font-medium">No units found</p>
          <p className="text-sm text-[#8F9BB3] mt-1">
            {activeFilterCount > 0
              ? "Try clearing filters"
              : "Create your first unit to get started"}
          </p>
        </div>
      )}

      {!isLoading && viewMode === "grid" && units.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {units.map((u) => (
            <article
              key={u.id}
              className="bg-white rounded-xl border border-[#EDF1F7] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Grid3x3 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#222B45]">{u.name}</h3>
                    {u.code && (
                      <p className="text-xs text-[#8F9BB3]">{u.code}</p>
                    )}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${statusClass[u.status]}`}
                >
                  {u.status === "active" ? "Active" : "Archived"}
                </span>
              </div>

              {u.description && (
                <p className="text-sm text-[#8F9BB3] mt-3 line-clamp-2">
                  {u.description}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Total</p>
                  <p className="text-lg font-semibold">{u.totalMembers}</p>
                </div>
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Active</p>
                  <p className="text-lg font-semibold">{u.activeMembers}</p>
                </div>
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Inactive</p>
                  <p className="text-lg font-semibold">{u.inactiveMembers}</p>
                </div>
              </div>

              {u.coordinator && (
                <p className="text-xs text-[#8F9BB3] mt-3">
                  Coordinator:{" "}
                  <span className="font-medium">{u.coordinator}</span>
                </p>
              )}

              <div className="flex items-center gap-2 mt-4">
                <Link
                  href={`/dashboard/units/${u.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => setEditingId(u.id)}
                  className="px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] inline-flex items-center gap-1"
                  aria-label={`Edit ${u.name}`}
                >
                  <SquarePen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(u)}
                  className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 inline-flex items-center gap-1"
                  aria-label={`Delete ${u.name}`}
                >
                  <Archive className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && viewMode === "list" && units.length > 0 && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Members
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Coordinator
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
              {units.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-[#EDF1F7] last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/units/${u.id}`}
                      className="font-medium text-[#222B45] hover:text-primary"
                    >
                      {u.name}
                    </Link>
                    {u.code && (
                      <p className="text-xs text-[#8F9BB3]">{u.code}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {u.totalMembers} ({u.activeMembers} active)
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {u.coordinator || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${statusClass[u.status]}`}
                    >
                      {u.status === "active" ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link
                        href={`/dashboard/units/${u.id}`}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setEditingId(u.id)}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="Edit"
                      >
                        <SquarePen className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPendingDelete(u)}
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

      <CreateUnitModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      <UnitFormModal
        isOpen={!!editingId}
        onClose={() => setEditingId(null)}
        unit={editingDetail.data ?? null}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        isLoading={isDeleting}
        title={`Delete unit "${pendingDelete?.name ?? ""}"?`}
        description="This is a superadmin-only action. The unit and its memberships will be removed."
        confirmLabel="Delete Unit"
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteUnit(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
