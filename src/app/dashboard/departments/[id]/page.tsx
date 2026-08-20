"use client";

/**
 * page.tsx — Department detail
 *
 * Tabs: Overview / Members / Leadership / Units
 *
 * Top-right actions:
 *  - Edit          → DepartmentFormModal (live PATCH)
 *  - Delete        → ConfirmDialog (superadmin only)
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Briefcase,
  Loader2,
  Users,
  Crown,
  Grid3x3,
  Mail,
  Phone,
  SquarePen,
  Trash2,
  AlertTriangle,
  Plus,
  UserPlus,
} from "lucide-react";
import { useDepartmentDetail } from "@/hooks/useDepartments";
import DepartmentFormModal from "@/components/dashboard/departments/DepartmentFormModal";
import AddMemberToDepartmentModal from "@/components/dashboard/departments/AddMemberToDepartmentModal";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

type Tab = "overview" | "members" | "leadership" | "units";

export default function DepartmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const departmentId = params.id as string;
  const {
    data: department,
    isLoading,
    error,
    members,
    leadership,
    units,
    deleteDepartment,
    isDeleting,
  } = useDepartmentDetail(departmentId);

  const [tab, setTab] = useState<Tab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading department...</p>
      </div>
    );
  }

  if (error || !department) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Department not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/departments")}>
          Back to Departments
        </Button>
      </div>
    );
  }

  const handleDelete = async () => {
    await deleteDepartment();
    setConfirmDelete(false);
    router.push("/dashboard/departments");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/departments")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Departments
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {department.name}
              </h1>
              <Badge
                variant="outline"
                className={
                  department.status === "active"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }
              >
                {department.status === "active" ? "Active" : "Archived"}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              {department.category} department
              {department.meetingDay && ` • Meets ${department.meetingDay}`}
              {department.meetingTime && ` at ${department.meetingTime}`}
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

      <div className="border-b border-[#EDF1F7] flex flex-wrap gap-6">
        {(["overview", "members", "leadership", "units"] as const).map((t) => (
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
              <Briefcase className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Department Info</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Category</span>
                <span>{department.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Founded</span>
                <span>{formatDate(department.foundedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Total Members</span>
                <span>{department.totalMembers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8F9BB3]">Active Members</span>
                <span>{department.activeMembers}</span>
              </div>
              {department.maxUnits != null && (
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Max Units</span>
                  <span>{department.maxUnits}</span>
                </div>
              )}
            </div>
            {department.description && (
              <div className="border-t border-[#EDF1F7] pt-4 mt-4">
                <p className="text-sm text-[#8F9BB3] mb-1">Description</p>
                <p className="text-sm">{department.description}</p>
              </div>
            )}
            <div className="border-t border-[#EDF1F7] pt-4">
              <Link
                href={`/dashboard/departments/${departmentId}/edit`}
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                Full edit page <Plus className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Leadership</h3>
            </div>
            {department.headOfDepartment?.name && (
              <div className="border border-[#EDF1F7] rounded-lg p-3">
                <p className="text-xs text-[#8F9BB3]">Head of Department</p>
                <p className="font-medium">{department.headOfDepartment.name}</p>
                {department.headOfDepartment.email && (
                  <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {department.headOfDepartment.email}
                  </p>
                )}
                {department.headOfDepartment.phone && (
                  <p className="text-xs text-[#8F9BB3] flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {department.headOfDepartment.phone}
                  </p>
                )}
              </div>
            )}
            {!department.headOfDepartment?.name && (
              <p className="text-sm text-[#8F9BB3]">
                No head of department assigned yet. Use the edit modal to appoint one.
              </p>
            )}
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
              <p>No members in this department yet</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Unit
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Status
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
                      {m.email && (
                        <p className="text-xs text-[#8F9BB3]">{m.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {m.unitName || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{m.status}</Badge>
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
          </div>
          {leadership.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" />
              Loading leadership...
            </div>
          ) : (leadership.data?.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Crown className="w-12 h-12 mx-auto mb-3" />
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
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Days Left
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
                    <td className="px-4 py-3 text-sm">{l.role}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{l.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {l.daysUntilExpiry ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "units" && (
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-[#EDF1F7]">
            <p className="font-semibold text-[#222B45]">
              Units ({units.data?.length ?? 0})
            </p>
          </div>
          {units.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="animate-spin w-6 h-6 mx-auto mb-2" />
              Loading units...
            </div>
          ) : (units.data?.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Grid3x3 className="w-12 h-12 mx-auto mb-3" />
              <p>No units in this department yet</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Leader
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Members
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Alerts
                  </th>
                </tr>
              </thead>
              <tbody>
                {units.data?.map((u) => (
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
                    <td className="px-4 py-3 text-sm">{u.leader || "—"}</td>
                    <td className="px-4 py-3 text-sm">{u.memberCount}</td>
                    <td className="px-4 py-3">
                      {u.alerts > 0 ? (
                        <Badge className="bg-orange-50 text-orange-700 border-orange-200 gap-1">
                          <AlertTriangle className="w-3 h-3" /> {u.alerts}
                        </Badge>
                      ) : (
                        <span className="text-xs text-[#8F9BB3]">0</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <DepartmentFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        department={department}
      />

      <AddMemberToDepartmentModal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        departmentId={departmentId}
      />

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        isLoading={isDeleting}
        title={`Delete department "${department.name}"?`}
        description="This is a superadmin-only action. The department and all unit memberships will be removed."
        confirmLabel="Delete Department"
        onConfirm={handleDelete}
      />
    </div>
  );
}
