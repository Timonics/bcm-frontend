"use client";

/**
 * page.tsx — Band Management (list)
 *
 * Grid + list views of all bands. Per-card actions:
 *  - View   → /dashboard/bands/{id}
 *  - Edit   → opens BandFormModal (live PATCH). A detail query is run in
 *              the background so the form has every editable field
 *              (overview DTO doesn't return foundedDate, meetingSchedule*,
 *              age bracket, etc.)
 *  - Delete → opens a confirmation modal
 *
 * Top-right "New Band" opens the same modal in create mode.
 */

import { useState } from "react";
import Link from "next/link";
import {
  Music,
  Search,
  Users,
  Plus,
  Grid3x3,
  List,
  Eye,
  SquarePen,
  Archive,
} from "lucide-react";
import { useBands } from "@/hooks/useBands";
import { BandsService } from "@/services/bands.service";
import type {
  BandDetailResponseDto,
  BandOverviewResponseDto,
} from "@/types/bands-api.types";
import BandFormModal from "@/components/dashboard/bands/BandFormModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";

const bandTypeLabel: Record<BandOverviewResponseDto["bandType"], string> = {
  male: "Male",
  female: "Female",
  mixed: "Mixed",
};

const bandTypeClass: Record<BandOverviewResponseDto["bandType"], string> = {
  male: "bg-blue-50 text-blue-700 border-blue-200",
  female: "bg-pink-50 text-pink-700 border-pink-200",
  mixed: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function BandsPage() {
  const {
    bands,
    stats,
    isLoading,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    deleteBand,
    isDeleting,
  } = useBands();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<BandOverviewResponseDto | null>(null);

  /**
   * Detail query for the currently edited band.
   */
  const editingDetail = useQuery<BandDetailResponseDto | null>({
    queryKey: editingId
      ? queryKeys.bands.detail(editingId)
      : ["bands", "noop"],
    queryFn: () =>
      editingId ? BandsService.getBandById(editingId) : Promise.resolve(null),
    enabled: !!editingId,
  });

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <Music className="w-6 h-6 text-primary" />
            Band Management
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Manage all church bands and their members
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          New Band
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Music className="w-5 h-5 text-primary mb-2" />
          <p className="text-xs text-[#8F9BB3]">Total Bands</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.totalBands}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Users className="w-5 h-5 text-green-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Active Bands</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.activeBands}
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
          <Music className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Overgrown Members</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {stats.overgrown}
          </p>
        </article>
      </div>

      <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search bands..."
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
          value={filters.bandType}
          onChange={(e) =>
            setFilters({ ...filters, bandType: e.target.value as any })
          }
          className="px-3 py-2 border border-[#EDF1F7] rounded-lg"
        >
          <option value="all">All types</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="mixed">Mixed</option>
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
          Loading bands...
        </div>
      )}

      {!isLoading && bands.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-[#EDF1F7]">
          <Music className="w-12 h-12 text-[#8F9BB3] mx-auto mb-3" />
          <p className="text-[#222B45] font-medium">No bands found</p>
          <p className="text-sm text-[#8F9BB3] mt-1">
            {activeFilterCount > 0
              ? "Try clearing filters"
              : "Create your first band to get started"}
          </p>
        </div>
      )}

      {!isLoading && viewMode === "grid" && bands.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bands.map((band) => (
            <article
              key={band.id}
              className="bg-white rounded-xl border border-[#EDF1F7] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Music className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#222B45]">
                      {band.name}
                    </h3>
                    {band.code && (
                      <p className="text-xs text-[#8F9BB3]">{band.code}</p>
                    )}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${bandTypeClass[band.bandType]}`}
                >
                  {bandTypeLabel[band.bandType]}
                </span>
              </div>

              {band.description && (
                <p className="text-sm text-[#8F9BB3] mt-3 line-clamp-2">
                  {band.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 mt-4 text-center">
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Total</p>
                  <p className="text-lg font-semibold">{band.totalMembers}</p>
                </div>
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Active</p>
                  <p className="text-lg font-semibold">{band.activeMembers}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Link
                  href={`/dashboard/bands/${band.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => setEditingId(band.id)}
                  className="px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] inline-flex items-center gap-1"
                  aria-label={`Edit ${band.name}`}
                >
                  <SquarePen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(band)}
                  className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 inline-flex items-center gap-1"
                  aria-label={`Delete ${band.name}`}
                >
                  <Archive className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && viewMode === "list" && bands.length > 0 && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                  Type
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
              {bands.map((band) => (
                <tr
                  key={band.id}
                  className="border-b border-[#EDF1F7] last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/bands/${band.id}`}
                      className="font-medium text-[#222B45] hover:text-primary"
                    >
                      {band.name}
                    </Link>
                    {band.code && (
                      <p className="text-xs text-[#8F9BB3]">{band.code}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${bandTypeClass[band.bandType]}`}
                    >
                      {bandTypeLabel[band.bandType]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {band.totalMembers} ({band.activeMembers} active)
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                        band.status === "active"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {band.status === "active" ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link
                        href={`/dashboard/bands/${band.id}`}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingId(band.id)}
                        className="p-1.5 text-[#8F9BB3] hover:text-primary"
                        aria-label="Edit"
                      >
                        <SquarePen className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(band)}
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

      <BandFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        band={null}
      />

      <BandFormModal
        isOpen={!!editingId}
        onClose={() => setEditingId(null)}
        band={editingDetail.data ?? null}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        isLoading={isDeleting}
        title={`Delete band "${pendingDelete?.name ?? ""}"?`}
        description="This is a superadmin-only action. The band and all membership records will be removed."
        confirmLabel="Delete Band"
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteBand(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
