"use client";

/**
 * AddMemberToBatchModal.tsx
 *
 * Member picker for adding to a class batch. Calls
 * POST /classes/{type}/batches/{id}/members with source set to "manual".
 */

import { useEffect, useMemo, useState } from "react";
import { X, UserPlus, Search, Loader2 } from "lucide-react";
import type { ClassType } from "@/types/classes-api.types";
import { MemberService } from "@/services/members.service";
import { ClassesService } from "@/services/classes.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ApiMember } from "@/types/member-api.types";

interface AddMemberToBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  classType: ClassType;
  batchId: string;
}

export default function AddMemberToBatchModal({
  isOpen,
  onClose,
  classType,
  batchId,
}: AddMemberToBatchModalProps) {
  const queryClient = useQueryClient();
  const [members, setMembers] = useState<ApiMember[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedId("");
    setSearch("");
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await MemberService.getMembers({ limit: 500 });
        if (cancelled) return;
        setMembers((res ?? []) as unknown as ApiMember[]);
      } catch {
        /* toast */
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const filtered = useMemo(() => {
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
      ClassesService.addMember(classType, batchId, {
        memberId: selectedId,
        source: "manual",
      }),
    onSuccess: () => {
      toast.success("Member added to batch");
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.detail(classType, batchId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.list(classType, {}),
      });
      onClose();
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add member"),
  });

  if (!isOpen) return null;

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
                Add Member to Batch
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Enrollment source: manual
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
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-[#8F9BB3]">
                No members match
              </div>
            ) : (
              <ul className="max-h-64 overflow-y-auto divide-y divide-[#EDF1F7]">
                {filtered.slice(0, 100).map((m) => {
                  const fullName =
                    [m.firstName, m.middleName, m.surname]
                      .filter(Boolean)
                      .join(" ") || "(no name)";
                  const isSelected = m.id === selectedId;
                  return (
                    <li
                      key={m.id}
                      onClick={() => setSelectedId(m.id)}
                      className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-[#F7F9FC] ${
                        isSelected ? "bg-[#EEF4FF]" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        readOnly
                        checked={isSelected}
                      />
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
            onClick={() => mutation.mutate()}
            disabled={!selectedId || mutation.isPending}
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
