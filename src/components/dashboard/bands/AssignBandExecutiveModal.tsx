"use client";

/**
 * AssignBandExecutiveModal.tsx
 *
 * Assign a band executive (patron / matron / captain / vice_captain / secretary)
 * to a member. POST /bands/{id}/executives.
 */

import { useEffect, useMemo, useState } from "react";
import { X, Crown, Search, Loader2 } from "lucide-react";
import { useBandDetail } from "@/hooks/useBands";
import type { AssignBandExecutiveDto } from "@/types/bands-api.types";
import { MemberService } from "@/services/members.service";
import type { ApiMember } from "@/types/member-api.types";

const BAND_EXECUTIVE_ROLES: { value: NonNullable<AssignBandExecutiveDto["role"]>; label: string }[] = [
  { value: "patron", label: "Patron" },
  { value: "matron", label: "Matron" },
  { value: "captain", label: "Captain" },
  { value: "vice_captain", label: "Vice Captain" },
  { value: "secretary", label: "Secretary" },
];

interface AssignBandExecutiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  bandId: string;
}

export default function AssignBandExecutiveModal({
  isOpen,
  onClose,
  bandId,
}: AssignBandExecutiveModalProps) {
  const { assignExecutive, isAssigningExecutive } = useBandDetail(bandId);
  const [members, setMembers] = useState<ApiMember[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [role, setRole] = useState<NonNullable<AssignBandExecutiveDto["role"]>>(
    "captain",
  );
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedId("");
    setSearch("");
    setRole("captain");
    setStartDate(new Date().toISOString().slice(0, 10));
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await MemberService.getMembers({ limit: 500 });
        if (!cancelled) setMembers((res ?? []) as unknown as ApiMember[]);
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
      return name.includes(q) || (m.memberCode ?? "").toLowerCase().includes(q);
    });
  }, [members, search]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedId) return;
    await assignExecutive({
      memberId: selectedId,
      role,
      startDate,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !isAssigningExecutive && onClose()}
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
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Assign Band Executive
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Choose a member and an executive role
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isAssigningExecutive}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Role
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(
                  e.target.value as NonNullable<
                    AssignBandExecutiveDto["role"]
                  >,
                )
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {BAND_EXECUTIVE_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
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
                placeholder="Name or code..."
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
              <ul className="max-h-56 overflow-y-auto divide-y divide-[#EDF1F7]">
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
                          {m.memberCode ?? m.id}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Start date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isAssigningExecutive}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedId || isAssigningExecutive}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {isAssigningExecutive && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {isAssigningExecutive ? "Assigning…" : "Assign Executive"}
          </button>
        </div>
      </div>
    </div>
  );
}
