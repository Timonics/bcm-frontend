"use client";

/**
 * page.tsx — Band detail
 *
 * Tabs: Overview / Members / Leadership
 *
 * Top-right actions:
 *  - Edit Band          → opens BandFormModal (live PATCH)
 *  - Delete Band        → opens ConfirmDialog (superadmin only)
 *  - Add Member         → opens AddMemberToBandModal (Members tab)
 *  - Assign Executive   → opens AssignBandExecutiveModal (Leadership tab)
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Music,
  Loader2,
  Users,
  Crown,
  Mail,
  Phone,
  SquarePen,
  Trash2,
  UserPlus,
  Plus,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useBandDetail } from "@/hooks/useBands";
import BandFormModal from "@/components/dashboard/bands/BandFormModal";
import AddMemberToBandModal from "@/components/dashboard/bands/AddMemberToBandModal";
import AssignBandExecutiveModal from "@/components/dashboard/bands/AssignBandExecutiveModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { BandDetailResponseDto } from "@/types/bands-api.types";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

type Tab = "overview" | "members" | "leadership";

export default function BandDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bandId = params.id as string;
  const {
    data: band,
    isLoading,
    error,
    members,
    leadership,
    removeMember,
    isRemovingMember,
    deleteBand,
    isDeleting,
  } = useBandDetail(bandId);

  const [tab, setTab] = useState<Tab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [assignExOpen, setAssignExOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading band...</p>
      </div>
    );
  }

  if (error || !band) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Band not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/bands")}>
          Back to Bands
        </Button>
      </div>
    );
  }

  const handleRemoveMember = async () => {
    if (!pendingRemove) return;
    await removeMember(pendingRemove.id);
    setPendingRemove(null);
  };

  const handleDeleteBand = async () => {
    await deleteBand();
    setConfirmDelete(false);
    router.push("/dashboard/bands");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/bands")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Bands
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {band.name}
              </h1>
              <Badge
                variant="outline"
                className={
                  band.status === "active"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }
              >
                {band.status === "active" ? "Active" : "Archived"}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              {band.code ? `${band.code} • ` : ""}
              {band.bandType} band
              {band.meetingScheduleDay && band.meetingScheduleTime
                ? ` • Meets ${band.meetingScheduleDay} at ${band.meetingScheduleTime}`
                : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setEditOpen(true)}
          >
            <SquarePen className="w-4 h-4" /> Edit Band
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
            className={`py-2 px-1 text-sm font-medium border-b-2 -mb-px ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-[#8F9BB3] hover:text-[#222B45]"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Band Info</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Type</span>
                <span>{band.bandType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Founded</span>
                <span>{formatDate(band.foundedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Total Members</span>
                <span>{band.totalMembers}</span>
              </div>
              {band.hasAgeBracket && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Age bracket</span>
                  <span>
                    {band.minAge} – {band.maxAge}
                  </span>
                </div>
              )}
              {band.meetingScheduleDay && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Meets</span>
                  <span>
                    {band.meetingScheduleDay}
                    {band.meetingScheduleTime
                      ? ` at ${band.meetingScheduleTime}`
                      : ""}
                  </span>
                </div>
              )}
            </div>
            {band.description && (
              <div className="border-t border-[#EDF1F7] pt-4 mt-4">
                <p className="text-sm text-[#8F9BB3] mb-1">Description</p>
                <p className="text-sm">{band.description}</p>
              </div>
            )}
            <div className="border-t border-[#EDF1F7] pt-4">
              <Link
                href={`/dashboard/bands/${bandId}/edit`}
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                Full edit page <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Leadership</h3>
            </div>
            {band.coordinator?.name && (
              <div className="border border-[#EDF1F7] rounded-lg p-3">
                <p className="text-xs text-[#8F9BB3]">Coordinator</p>
                <p className="font-medium">{band.coordinator.name}</p>
                {band.coordinator.email && (
                  <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {band.coordinator.email}
                  </p>
                )}
                {band.coordinator.phone && (
                  <p className="text-xs text-[#8F9BB3] flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {band.coordinator.phone}
                  </p>
                )}
              </div>
            )}
            {band.captain?.name && (
              <div className="border border-[#EDF1F7] rounded-lg p-3">
                <p className="text-xs text-[#8F9BB3]">Captain</p>
                <p className="font-medium">{band.captain.name}</p>
                {band.captain.email && (
                  <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {band.captain.email}
                  </p>
                )}
              </div>
            )}
            {!band.coordinator?.name && !band.captain?.name && (
              <p className="text-sm text-[#8F9BB3]">
                No leadership assigned yet
              </p>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTab("leadership");
                setAssignExOpen(true);
              }}
              className="gap-2"
            >
              <Plus className="w-4 h-4" /> Assign Executive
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
              <p>No members in this band yet</p>
              <p className="text-xs mt-1">Use the button above to add one</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Member
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Code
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
                        {m.gender}{" "}
                        {m.age ? `· ${m.age} yrs` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono">
                      {m.memberCode}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatDate(m.joinDate)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          m.isOvergrown
                            ? "bg-orange-50 text-orange-700 border-orange-200"
                            : m.status === "active"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                        }
                      >
                        {m.isOvergrown
                          ? "Overgrown"
                          : m.status === "active"
                            ? "Active"
                            : "Suspended"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          setPendingRemove({ id: m.id, name: m.name })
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
              onClick={() => setAssignExOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" /> Assign Executive
            </Button>
          </div>
          {leadership.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" />
              Loading leadership...
            </div>
          ) : (leadership.data?.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Crown className="w-12 h-12 mx-auto mb-3" />
              <p>No executive assignments yet</p>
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
                      {l.role.replace("_", " ")}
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

      {/* Modals */}
      <BandFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        band={band as BandDetailResponseDto}
      />

      <AddMemberToBandModal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        bandId={bandId}
      />

      <AssignBandExecutiveModal
        isOpen={assignExOpen}
        onClose={() => setAssignExOpen(false)}
        bandId={bandId}
      />

      <ConfirmDialog
        isOpen={!!pendingRemove}
        onClose={() => setPendingRemove(null)}
        onConfirm={handleRemoveMember}
        isLoading={isRemovingMember}
        title={`Remove ${pendingRemove?.name ?? "member"}?`}
        description="They will no longer appear on this band's member list."
        confirmLabel="Remove"
      />

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteBand}
        isLoading={isDeleting}
        title={`Delete band "${band.name}"?`}
        description="This is a superadmin-only action. The band and all membership records will be removed."
        confirmLabel="Delete Band"
      />
    </div>
  );
}
