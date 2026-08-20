"use client";

/**
 * page.tsx — Batch detail
 *
 * Tabs: Overview / Members / Leadership
 *
 * Top-right actions:
 *  - Edit batch             → EditBatchModal
 *  - Delete batch           → ConfirmDialog (superadmin only)
 *  - Start / Close / Complete batch
 *  - Mark ready for graduation
 *  - Add Member             → AddMemberToBatchModal
 *  - Assign Leadership      → AssignClassLeadershipModal
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  GraduationCap,
  Loader2,
  Users,
  Calendar,
  CheckCircle,
  Crown,
  Trash2,
  Plus,
  UserPlus,
  SquarePen,
} from "lucide-react";
import { useClassBatchDetail } from "@/hooks/useClasses";
import type { ClassType, ClassBatchMemberDto } from "@/types/classes-api.types";
import { EditBatchModal } from "@/components/dashboard/classes/EditBatchModal";
import AddMemberToBatchModal from "@/components/dashboard/classes/AddMemberToBatchModal";
import AssignClassLeadershipModal from "@/components/dashboard/classes/AssignClassLeadershipModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const normalizeType = (raw: string): ClassType => {
  const v = raw.toLowerCase();
  if (v === "pre-youth" || v === "preyouth") return "PREYOUTH";
  if (v === "baptismal") return "BAPTISMAL";
  if (v === "ets") return "ETS";
  return "PREYOUTH";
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

const enrollmentStatusClass: Record<string, string> = {
  enrolled: "bg-blue-50 text-blue-700 border-blue-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  rolled_over: "bg-slate-50 text-slate-600 border-slate-200",
};

type Tab = "overview" | "members" | "leadership";

export default function ClassBatchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const type = normalizeType(params.type as string);
  const batchId = params.batchId as string;
  const {
    data: batch,
    isLoading,
    error,
    removeMember,
    isRemovingMember,
    markReady,
    isMarkingReady,
    updateStatus,
    isUpdatingStatus,
    deleteBatch,
    isDeleting,
  } = useClassBatchDetail(type, batchId);

  const [tab, setTab] = useState<Tab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [assignLeadOpen, setAssignLeadOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [pendingStatus, setPendingStatus] = useState<
    | { label: string; status: string }
    | null
  >(null);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading batch...</p>
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Batch not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/classes")}>
          Back to Classes
        </Button>
      </div>
    );
  }

  const handleStart = () =>
    setPendingStatus({ label: "begin this batch's sessions", status: "started" });
  const handleClose = () =>
    setPendingStatus({ label: "close this batch", status: "closed" });
  const handleComplete = () =>
    setPendingStatus({
      label: "mark this batch as completed",
      status: "completed",
    });
  const handleMarkReady = async () => {
    await markReady();
  };

  const handleStatusConfirm = async () => {
    if (!pendingStatus) return;
    await updateStatus({ status: pendingStatus.status as any });
    setPendingStatus(null);
  };

  const handleDeleteBatch = async () => {
    await deleteBatch();
    setConfirmDelete(false);
    router.push("/dashboard/classes");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/classes")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Classes
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {batch.batchCode}
              </h1>
              <Badge
                variant="outline"
                className={`capitalize ${
                  statusClass[batch.status] ??
                  "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {batch.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              {classTypeLabel[type]} class • {batch.year}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setEditOpen(true)}
            className="gap-2"
          >
            <SquarePen className="w-4 h-4" /> Edit
          </Button>
          <Button
            variant="outline"
            onClick={() => setConfirmDelete(true)}
            className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
          {batch.status === "not_started" && (
            <Button
              onClick={handleStart}
              disabled={isUpdatingStatus}
              variant="outline"
              className="gap-2"
            >
              <Calendar className="w-4 h-4" /> Start Batch
            </Button>
          )}
          {(batch.status === "started" || batch.status === "open") && (
            <Button
              onClick={handleClose}
              disabled={isUpdatingStatus}
              variant="outline"
              className="gap-2"
            >
              <CheckCircle className="w-4 h-4" /> Close Batch
            </Button>
          )}
          {batch.status !== "completed" && batch.status !== "archived" && (
            <Button
              onClick={handleComplete}
              disabled={isUpdatingStatus}
              variant="outline"
              className="gap-2"
            >
              <CheckCircle className="w-4 h-4" /> Mark Completed
            </Button>
          )}
          {batch.readyForGraduation !== undefined &&
            batch.readyForGraduation > 0 && (
              <Button
                onClick={handleMarkReady}
                disabled={isMarkingReady}
                className="gap-2"
              >
                <GraduationCap className="w-4 h-4" /> Mark Ready
              </Button>
            )}
        </div>
      </div>

      <div className="border-b border-[#EDF1F7] flex gap-6">
        {(["overview", "members", "leadership"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px ${tab === t ? "border-primary text-primary" : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"}`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Batch Info</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Code</span>
                <span className="font-mono">{batch.batchCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Class Type</span>
                <span>{classTypeLabel[type]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Year</span>
                <span>{batch.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Total Members</span>
                <span>{batch.totalMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Active Members</span>
                <span>{batch.activeMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Completion</span>
                <span>{batch.completionProgress ?? 0}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Period</span>
                <span>
                  {formatDate(batch.startDate)} → {formatDate(batch.endDate)}
                </span>
              </div>
              {(batch.pendingApprovals ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Pending Approvals</span>
                  <Badge
                    variant="outline"
                    className="bg-orange-50 text-orange-700 border-orange-200"
                  >
                    {batch.pendingApprovals}
                  </Badge>
                </div>
              )}
              {(batch.readyForGraduation ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Ready for Graduation</span>
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-green-700 border-green-200"
                  >
                    {batch.readyForGraduation}
                  </Badge>
                </div>
              )}
              {(batch.bandEligible ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Band Eligible</span>
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {batch.bandEligible}
                  </Badge>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Leadership</h3>
              <button
                onClick={() => setAssignLeadOpen(true)}
                className="ml-auto text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Assign
              </button>
            </div>
            {batch.leadership?.length ? (
              <div className="space-y-2">
                {batch.leadership.map((l) => (
                  <div
                    key={l.id}
                    className="border border-[#EDF1F7] rounded-lg p-3"
                  >
                    <p className="font-medium">{l.name}</p>
                    <p className="text-xs text-[#8F9BB3] capitalize">
                      {l.role.replace(/_/g, " ")}
                    </p>
                    <Badge
                      variant="outline"
                      className={
                        l.status === "active"
                          ? "bg-green-50 text-green-700 border-green-200 mt-1"
                          : l.status === "acting"
                            ? "bg-blue-50 text-blue-700 border-blue-200 mt-1"
                            : "bg-slate-50 text-slate-600 border-slate-200 mt-1"
                      }
                    >
                      {l.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#8F9BB3]">
                No leadership assigned yet
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "members" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#EDF1F7]">
            <p className="font-semibold text-[#222B45]">
              Members ({batch.members?.length ?? 0})
            </p>
            <Button
              variant="default"
              size="sm"
              onClick={() => setAddMemberOpen(true)}
              className="gap-2"
            >
              <UserPlus className="w-4 h-4" /> Add Member
            </Button>
          </div>
          {batch.members?.length ? (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Enrolled
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Attendance
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#8F9BB3]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {batch.members.map((m: ClassBatchMemberDto) => (
                  <tr
                    key={m.id}
                    className="border-b border-[#EDF1F7] last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#222B45]">{m.name}</p>
                      <p className="text-xs text-[#8F9BB3]">
                        {m.gender} {m.age ? `· ${m.age} yrs` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatDate(m.enrolledAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          enrollmentStatusClass[m.enrollmentStatus] ??
                          "bg-slate-50 text-slate-600 border-slate-200"
                        }
                      >
                        {m.enrollmentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {m.attendancePercentage !== undefined
                        ? `${m.attendancePercentage}%`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          setConfirmRemove({ id: m.id, name: m.name })
                        }
                        disabled={isRemovingMember}
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Users className="w-12 h-12 mx-auto mb-3" />
              <p>No members enrolled in this batch</p>
              <p className="text-xs mt-1">
                Use the button above to enroll one
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "leadership" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#EDF1F7]">
            <p className="font-semibold text-[#222B45]">
              Leadership ({batch.leadership?.length ?? 0})
            </p>
            <Button
              variant="default"
              size="sm"
              onClick={() => setAssignLeadOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" /> Assign Leadership
            </Button>
          </div>
          {batch.leadership?.length ? (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Since
                  </th>
                </tr>
              </thead>
              <tbody>
                {batch.leadership.map((l) => (
                  <tr
                    key={l.id}
                    className="border-b border-[#EDF1F7] last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-[#222B45]">
                      {l.name}
                    </td>
                    <td className="px-4 py-3 text-sm capitalize">
                      {l.role.replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatDate(l.startDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Crown className="w-12 h-12 mx-auto mb-3" />
              <p>No leadership assigned yet</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <EditBatchModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        classType={type}
        batchId={batchId}
        initialData={batch}
      />

      <AddMemberToBatchModal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        classType={type}
        batchId={batchId}
      />

      <AssignClassLeadershipModal
        isOpen={assignLeadOpen}
        onClose={() => setAssignLeadOpen(false)}
        classType={type}
        batchId={batchId}
      />

      <ConfirmDialog
        isOpen={!!pendingStatus}
        onClose={() => setPendingStatus(null)}
        onConfirm={handleStatusConfirm}
        isLoading={isUpdatingStatus}
        title={`Confirm status change?`}
        description={`You're about to ${pendingStatus?.label ?? ""}.`}
        confirmLabel="Continue"
      />

      <ConfirmDialog
        isOpen={!!confirmRemove}
        onClose={() => setConfirmRemove(null)}
        onConfirm={async () => {
          if (!confirmRemove) return;
          await removeMember(confirmRemove.id);
          setConfirmRemove(null);
        }}
        isLoading={isRemovingMember}
        title={`Remove ${confirmRemove?.name ?? "member"}?`}
        description="They will be removed from the batch. Enrollment history is kept."
        confirmLabel="Remove"
      />

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteBatch}
        isLoading={isDeleting}
        title={`Delete batch "${batch.batchCode}"?`}
        description="This is a superadmin-only action. The batch and all enrollments will be removed."
        confirmLabel="Delete Batch"
      />
    </div>
  );
}
