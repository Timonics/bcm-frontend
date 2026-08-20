"use client";

/**
 * AddMemberToDepartmentModal.tsx
 *
 * Member picker + unit picker. The unit must belong to the department
 * (POST /departments/{id}/members validates this). Calls
 * POST /departments/{id}/members.
 */

import { useEffect, useMemo, useState } from "react";
import { X, UserPlus, Search, Loader2, Building2 } from "lucide-react";
import { DepartmentsService } from "@/services/departments.service";
import { MemberService } from "@/services/members.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ApiMember } from "@/types/member-api.types";

interface AddMemberToDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
}

export default function AddMemberToDepartmentModal({
  isOpen,
  onClose,
  departmentId,
}: AddMemberToDepartmentModalProps) {
  const queryClient = useQueryClient();
  const [members, setMembers] = useState<ApiMember[]>([]);
  const [units, setUnits] = useState<
    Array<{ id: string; name: string; code?: string }>
  >([]);
  const [search, setSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedMemberId("");
    setSelectedUnitId("");
    setSearch("");
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const [membersRes, unitsRes] = await Promise.all([
          MemberService.getMembers({ limit: 500 }),
          DepartmentsService.getDepartmentUnits(departmentId).catch(
            () => [] as Array<{ id: string; name: string; code?: string }>,
          ),
        ]);
        if (cancelled) return;
        setMembers((membersRes ?? []) as unknown as ApiMember[]);
        setUnits(unitsRes ?? []);
      } catch {
        /* toast handled in api */
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, departmentId]);

  const filteredMembers = useMemo(() => {
    if (!search) return members;
    const q = search.toLowerCase();
    return members.filter((m) => {
      const name = [m.firstName, m.middleName, m.surname]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        name.includes(q) ||
        (m.memberCode ?? "").toLowerCase().includes(q) ||
        (m.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, search]);

  const mutation = useMutation({
    mutationFn: () =>
      DepartmentsService.addMember(departmentId, {
        memberId: selectedMemberId,
        unitId: selectedUnitId,
      }),
    onSuccess: () => {
      toast.success("Member added to department");
      queryClient.invalidateQueries({
        queryKey: queryKeys.departments.detail(departmentId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.departments.all() });
      onClose();
    },
    onError: (e: any) =>
      toast.error(e?.message || "Failed to add member"),
  });

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!selectedMemberId || !selectedUnitId) return;
    mutation.mutate();
  };

  const ready = !!selectedMemberId && !!selectedUnitId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !mutation.isPending && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#EDF1F7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Add Member to Department
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Pick a member and the unit they should join
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Unit (within this department)
            </label>
            {isLoading ? (
              <div className="text-sm text-[#8F9BB3]">Loading units…</div>
            ) : units.length === 0 ? (
              <p className="text-sm text-[#8F9BB3] p-3 bg-[#F7F9FC] rounded-lg">
                This department has no units yet. Add a unit first, then attach
                members to it.
              </p>
            ) : (
              <select
                value={selectedUnitId}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                <option value="">— Select a unit —</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                    {u.code ? ` (${u.code})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Search member
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, code, or email..."
                className="w-full pl-10 pr-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>

          <div className="border border-[#EDF1F7] rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-6 text-center text-[#8F9BB3]">
                <Loader2 className="animate-spin w-4 h-4 inline mr-2" />
                Loading members...
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="p-6 text-center text-[#8F9BB3]">
                No members match
              </div>
            ) : (
              <ul className="max-h-56 overflow-y-auto divide-y divide-[#EDF1F7]">
                {filteredMembers.slice(0, 100).map((m) => {
                  const fullName =
                    [m.firstName, m.middleName, m.surname]
                      .filter(Boolean)
                      .join(" ") || "(no name)";
                  const isSelected = m.id === selectedMemberId;
                  return (
                    <li
                      key={m.id}
                      onClick={() => setSelectedMemberId(m.id)}
                      className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-[#F7F9FC] ${
                        isSelected ? "bg-[#EEF4FF]" : ""
                      }`}
                    >
                      <input type="radio" readOnly checked={isSelected} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[#222B45] truncate">
                          {fullName}
                        </p>
                        <p className="text-xs text-[#8F9BB3] truncate">
                          {m.memberCode ?? m.id} · {m.gender}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {selectedMemberId && selectedUnitId && (
            <div className="p-3 bg-[#F7F9FC] rounded-lg flex items-center gap-2 text-sm text-[#222B45]">
              <Building2 className="w-4 h-4 text-[#8F9BB3]" />
              The member will be added to the selected unit, which counts
              toward the department membership.
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!ready || mutation.isPending}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {mutation.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {mutation.isPending ? "Adding…" : "Add Member"}
          </button>
        </div>
      </div>
    </div>
  );
}
