"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Search,
  Users,
  CheckCircle,
  Clock,
  Calendar,
  Eye,
  Plus,
  BookOpen,
  Droplet,
  Trash2,
} from "lucide-react";
import { useClassBatches, CLASS_TYPES } from "@/hooks/useClasses";
import type {
  ClassType,
  ClassBatchOverviewDto,
} from "@/types/classes-api.types";
import CreateBatchModal from "@/components/dashboard/classes/CreateBatchModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const classTypeIcon: Record<ClassType, React.ReactNode> = {
  PREYOUTH: <BookOpen className="w-4 h-4" />,
  BAPTISMAL: <Droplet className="w-4 h-4" />,
  ETS: <GraduationCap className="w-4 h-4" />,
};

const classTypeLabel: Record<ClassType, string> = {
  PREYOUTH: "Pre-Youth",
  BAPTISMAL: "Baptismal",
  ETS: "ETS",
};

const statusClass: Record<string, string> = {
  not_started: "bg-slate-50 text-slate-600 border-slate-200",
  started: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  open: "bg-blue-50 text-blue-700 border-blue-200",
  closed: "bg-slate-50 text-slate-600 border-slate-200",
  archived: "bg-slate-50 text-slate-600 border-slate-200",
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ClassesPage() {
  const [activeType, setActiveType] = useState<ClassType>("PREYOUTH");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<ClassBatchOverviewDto | null>(null);

  const {
    batches,
    isLoading,
    overview,
    deleteBatch,
    isDeleting,
  } = useClassBatches(activeType);

  const filteredBatches = useMemo(() => {
    if (!search) return batches;
    const q = search.toLowerCase();
    return batches.filter(
      (b) =>
        b.batchCode.toLowerCase().includes(q) ||
        classTypeLabel[b.classType].toLowerCase().includes(q),
    );
  }, [batches, search]);

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-primary" />
            Class Management
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Pre-Youth, Baptismal, and ETS classes
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          New Batch
        </button>
      </div>

      <div className="border-b border-[#EDF1F7] flex flex-wrap gap-6">
        {CLASS_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => {
              setActiveType(t.value);
              setSearch("");
            }}
            className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px inline-flex items-center gap-2 ${
              activeType === t.value
                ? "border-primary text-primary"
                : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"
            }`}
          >
            {classTypeIcon[t.value]} {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Calendar className="w-5 h-5 text-primary mb-2" />
          <p className="text-xs text-[#8F9BB3]">Active Batches</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.activeBatches}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Users className="w-5 h-5 text-blue-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Members in Class</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.membersInClasses}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <CheckCircle className="w-5 h-5 text-green-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Ready for Graduation</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.readyForGraduation}
          </p>
        </article>
        <article className="bg-white rounded-xl border border-[#EDF1F7] p-4">
          <Clock className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs text-[#8F9BB3]">Pending Approvals</p>
          <p className="text-2xl font-semibold text-[#222B45]">
            {overview.pendingApprovals}
          </p>
        </article>
      </div>

      <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex items-center gap-3">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${classTypeLabel[activeType]} batches...`}
            className="w-full pl-10 pr-3 py-2 border border-[#EDF1F7] rounded-lg"
          />
        </label>
      </div>

      {isLoading && (
        <div className="text-center py-12 text-[#8F9BB3]">
          Loading batches...
        </div>
      )}

      {!isLoading && filteredBatches.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-[#EDF1F7]">
          <GraduationCap className="w-12 h-12 text-[#8F9BB3] mx-auto mb-3" />
          <p className="text-[#222B45] font-medium">No batches found</p>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Click "New Batch" to create one
          </p>
        </div>
      )}

      {!isLoading && filteredBatches.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBatches.map((b) => (
            <article
              key={b.id}
              className="bg-white rounded-xl border border-[#EDF1F7] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    {classTypeIcon[b.classType]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#222B45]">
                      {b.batchCode}
                    </h3>
                    <p className="text-xs text-[#8F9BB3]">{b.year}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${
                    statusClass[b.status] ??
                    "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {b.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 text-center">
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Enrolled</p>
                  <p className="text-lg font-semibold">{b.membersEnrolled}</p>
                </div>
                <div className="bg-[#F7F9FC] rounded-lg p-2">
                  <p className="text-xs text-[#8F9BB3]">Capacity</p>
                  <p className="text-lg font-semibold">{b.maxCapacity}</p>
                </div>
              </div>

              <div className="mt-3 space-y-1 text-sm">
                <p className="flex items-center gap-2 text-[#8F9BB3]">
                  <Calendar className="w-3 h-3" /> {formatDate(b.startDate)}{" "}
                  → {formatDate(b.endDate)}
                </p>
                {b.coordinatorName && (
                  <p className="text-[#8F9BB3]">
                    Coordinator:{" "}
                    <span className="font-medium">{b.coordinatorName}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Link
                  href={`/dashboard/classes/${b.classType.toLowerCase().replace("_", "-")}/${b.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
                >
                  <Eye className="w-4 h-4" />
                  View Batch
                </Link>
                <button
                  type="button"
                  onClick={() => setPendingDelete(b)}
                  className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 inline-flex items-center gap-1"
                  aria-label={`Delete ${b.batchCode}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <CreateBatchModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        classType={activeType}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        isLoading={isDeleting}
        title={`Delete batch "${pendingDelete?.batchCode ?? ""}"?`}
        description="This is a superadmin-only action. The batch and its enrollments will be removed."
        confirmLabel="Delete Batch"
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteBatch(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
