"use client";

/**
 * page.tsx — Unit detail
 *
 * Tabs: Overview / Members / Leadership
 *
 * Top-right actions:
 *  - Edit                  → UnitFormModal
 *  - Delete                → ConfirmDialog (superadmin only)
 *  - Add Member            → AddMemberToUnitModal
 *  - Assign Leadership     → AssignUnitLeadershipModal
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Grid3x3,
  Loader2,
  Users,
  ShieldCheck,
  Mail,
  Phone,
  SquarePen,
  Trash2,
  Plus,
  UserPlus,
  Crown,
} from "lucide-react";
import { useUnitDetail } from "@/hooks/useUnits";
import UnitFormModal from "@/components/dashboard/units/UnitFormModal";
import AddMemberToUnitModal from "@/components/dashboard/units/AddMemberToUnitModal";
import AssignUnitLeadershipModal from "@/components/dashboard/units/AssignUnitLeadershipModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

type Tab = "overview" | "members" | "leadership";

export default function UnitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const unitId = params.id as string;
  const {
    data: unit,
    isLoading,
    error,
    members,
    leadership,
    removeMember,
    isRemovingMember,
    deleteUnit,
    isDeleting,
  } = useUnitDetail(unitId);

  const [tab, setTab] = useState<Tab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [assignLeadOpen, setAssignLeadOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading unit...</p>
      </div>
    );
  }

  if (error || !unit) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Unit not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/units")}>
          Back to Units
        </Button>
      </div>
    );
  }

  const handleRemove = async () => {
    if (!confirmRemove) return;
    await removeMember(confirmRemove.id);
    setConfirmRemove(null);
  };

  const handleDeleteUnit = async () => {
    await deleteUnit();
    setConfirmDelete(false);
    router.push("/dashboard/units");
  };

  // Coordinator info (if present) — typed loosely
  const coord = unit.coordinator as
    | { name?: string; email?: string; phone?: string }
    | undefined;

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/units")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Units
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {unit.name}
              </h1>
              <Badge
                variant="outline"
                className={
                  unit.status === "active"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }
              >
                {unit.status === "active" ? "Active" : "Archived"}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              {unit.code ? `${unit.code} • ` : ""}
              {unit.meetingScheduleDay && unit.meetingScheduleTime
                ? `Meets ${unit.meetingScheduleDay} at ${unit.meetingScheduleTime}`
                : "Schedule not set"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setEditOpen(true)}
          >
            <SquarePen className="w-4 h-4" /> Edit
          </Button>
          <Button
            variant="outline"
            className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="border-b border-[#EDF1F7] flex gap-6">
        {(["overview", "members", "leadership"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px capitalize ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Grid3x3 className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Unit Info</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Total Members</span>
                <span>{unit.totalMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Active</span>
                <span>{unit.activeMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Inactive</span>
                <span>{unit.inactiveMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Leadership Alerts</span>
                <span>{unit.leadershipAlerts}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Founded</span>
                <span>{formatDate(unit.foundedDate)}</span>
              </div>
            </div>
            {unit.description && (
              <div className="border-t border-[#EDF1F7] pt-4 mt-4">
                <p className="text-sm text-[#8F9BB3] mb-1">Description</p>
                <p className="text-sm">{unit.description}</p>
              </div>
            )}
            <div className="border-t border-[#EDF1F7] pt-4">
              <Link
                href={`/dashboard/units/${unitId}/edit`}
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                Full edit page <Plus className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Coordinator</h3>
            </div>
            {coord?.name ? (
              <div className="border border-[#EDF1F7] rounded-lg p-3">
                <p className="font-medium">{coord.name}</p>
                {coord.email && (
                  <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {coord.email}
                  </p>
                )}
                {coord.phone && (
                  <p className="text-xs text-[#8F9BB3] flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {coord.phone}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#8F9BB3]">No coordinator assigned</p>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAssignLeadOpen(true)}
              className="gap-2"
            >
              <Crown className="w-4 h-4" /> Assign Leadership
            </Button>
          </div>
        </div>
      )}

      {tab === "members" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#EDF1F7]">
            <p className="font-semibold text-[#222B45]">
              Members ({members.data?.length ?? 0})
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
          {members.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" />
              Loading members...
            </div>
          ) : (members.data?.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Users className="w-12 h-12 mx-auto mb-3" />
              <p>No members in this unit yet</p>
              <p className="text-xs mt-1">
                Use the button above to add one
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Joined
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
                {members.data?.map((m) => (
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
                      {formatDate(m.joinDate)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          m.status === "active"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }
                      >
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          setConfirmRemove({ id: m.id, name: m.name })
                        }
                        disabled={isRemovingMember}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "leadership" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#EDF1F7]">
            <p className="font-semibold text-[#222B45]">
              Leadership ({leadership.data?.length ?? 0})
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
          {leadership.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" />
              Loading leadership...
            </div>
          ) : (leadership.data?.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <ShieldCheck className="w-12 h-12 mx-auto mb-3" />
              <p>No leadership assignments yet</p>
            </div>
          ) : (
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
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {leadership.data?.map((l) => (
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
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          l.status === "active"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : l.status === "acting"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                        }
                      >
                        {l.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <UnitFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        unit={unit}
      />

      <AddMemberToUnitModal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        unitId={unitId}
      />

      <AssignUnitLeadershipModal
        isOpen={assignLeadOpen}
        onClose={() => setAssignLeadOpen(false)}
        unitId={unitId}
      />

      <ConfirmDialog
        isOpen={!!confirmRemove}
        onClose={() => setConfirmRemove(null)}
        onConfirm={handleRemove}
        isLoading={isRemovingMember}
        title={`Remove ${confirmRemove?.name ?? "member"}?`}
        description="They will no longer appear on this unit's member list."
        confirmLabel="Remove"
      />

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteUnit}
        isLoading={isDeleting}
        title={`Delete unit "${unit.name}"?`}
        description="This is a superadmin-only action. The unit and its memberships will be removed."
        confirmLabel="Delete Unit"
      />
    </div>
  );
}
