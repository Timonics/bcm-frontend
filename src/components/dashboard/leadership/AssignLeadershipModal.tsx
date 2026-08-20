"use client";

/**
 * AssignLeadershipModal.tsx
 *
 * Assign a leadership role to a member. The form needs to be contextually
 * aware because the role's scope entity drives what scope-id picker we
 * show (band → /bands, unit → /units, etc).
 *
 * POST /leadership/assignments
 */

import { useEffect, useMemo, useState } from "react";
import {
  X,
  Crown,
  Search,
  Loader2,
} from "lucide-react";
import { LeadershipService } from "@/services/leadership.service";
import { BandsService } from "@/services/bands.service";
import { UnitsService } from "@/services/units.service";
import { DepartmentsService } from "@/services/departments.service";
import { MemberService } from "@/services/members.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import { useClassBatches } from "@/hooks/useClasses";
import type {
  AssignLeadershipDto,
  LeadershipCategory,
  LeadershipRoleResponseDto,
  LeadershipScopeEntity,
} from "@/types/leadership-api.types";
import type { ApiMember } from "@/types/member-api.types";

interface AssignLeadershipModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Optional pre-filled category (from the active tab). */
  defaultCategory?: LeadershipCategory;
  /** Optional pre-selected role. */
  defaultRole?: LeadershipRoleResponseDto | null;
}

interface ScopeOption {
  id: string;
  label: string;
}

const SCOPE_ENTITIES: { value: LeadershipScopeEntity; label: string }[] = [
  { value: "CHURCH", label: "Church (global)" },
  { value: "BAND", label: "Band" },
  { value: "UNIT", label: "Unit" },
  { value: "DEPARTMENT", label: "Department" },
  { value: "CLASS_BATCH", label: "Class Batch" },
  { value: "PROJECT", label: "Committee project" },
];

export default function AssignLeadershipModal({
  isOpen,
  onClose,
  defaultCategory,
  defaultRole,
}: AssignLeadershipModalProps) {
  const queryClient = useQueryClient();

  const [roles, setRoles] = useState<LeadershipRoleResponseDto[]>([]);
  const [members, setMembers] = useState<ApiMember[]>([]);
  const [search, setSearch] = useState("");

  const [roleId, setRoleId] = useState<string>(defaultRole?.id ?? "");
  const [memberId, setMemberId] = useState<string>("");
  const [scopeEntity, setScopeEntity] =
    useState<LeadershipScopeEntity>("CHURCH");
  const [scopeId, setScopeId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = useState<string>("");

  const [scopeOptions, setScopeOptions] = useState<ScopeOption[]>([]);
  const [scopeLoading, setScopeLoading] = useState(false);

  // Reset on open
  useEffect(() => {
    if (!isOpen) return;
    setRoleId(defaultRole?.id ?? "");
    setMemberId("");
    setScopeId("");
    setScopeEntity(
      defaultRole?.scopeType === "global" ? "CHURCH" : "BAND",
    );
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate("");
    setSearch("");
  }, [isOpen, defaultRole]);

  // Load roles (filtered by category if default provided) and members
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    (async () => {
      try {
        const [rolesRes, membersRes] = await Promise.all([
          LeadershipService.getRoles(defaultCategory),
          MemberService.getMembers({ limit: 500 }),
        ]);
        if (cancelled) return;
        setRoles(rolesRes ?? []);
        setMembers((membersRes ?? []) as unknown as ApiMember[]);
      } catch {
        /* toast */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, defaultCategory]);

  // Load scope options for the chosen scopeEntity
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    (async () => {
      setScopeOptions([]);
      setScopeId("");
      if (
        scopeEntity === "CHURCH" ||
        scopeEntity === "PROJECT" /* projects handled via committees list */
      ) {
        setScopeOptions([]);
        return;
      }
      setScopeLoading(true);
      try {
        let opts: ScopeOption[] = [];
        if (scopeEntity === "BAND") {
          const bands = await BandsService.getBands();
          opts = bands.map((b) => ({ id: b.id, label: b.name }));
        } else if (scopeEntity === "UNIT") {
          const units = await UnitsService.getUnits();
          opts = units.map((u) => ({ id: u.id, label: u.name }));
        } else if (scopeEntity === "DEPARTMENT") {
          const deps = await DepartmentsService.getDepartments();
          opts = deps.map((d) => ({ id: d.id, label: d.name }));
        } else if (scopeEntity === "CLASS_BATCH") {
          // We can't list across all three classes modules from here
          // without re-using useClassBatches (hooks inside effects are
          // fragile). Approximate via direct service calls.
          const [py, ba, et] = await Promise.all([
            import("@/services/classes.service").then((m) =>
              m.ClassesService.getBatches("PREYOUTH").catch(() => [] as any[]),
            ),
            import("@/services/classes.service").then((m) =>
              m.ClassesService.getBatches("BAPTISMAL").catch(() => [] as any[]),
            ),
            import("@/services/classes.service").then((m) =>
              m.ClassesService.getBatches("ETS").catch(() => [] as any[]),
            ),
          ]);
          opts = [...py, ...ba, ...et].map((b: any) => ({
            id: b.id,
            label: `${b.batchCode} (${b.classType})`,
          }));
        }
        if (!cancelled) setScopeOptions(opts);
      } catch {
        /* toast */
      } finally {
        if (!cancelled) setScopeLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, scopeEntity]);

  // Pre-fill a label for project scope (TODO: fetch committees)
  useEffect(() => {
    if (scopeEntity === "PROJECT" && scopeOptions.length === 0) {
      setScopeOptions([
        { id: "placeholder", label: "(pick from a committee project)" },
      ]);
    }
  }, [scopeEntity, scopeOptions.length]);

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
    mutationFn: () => {
      const payload: AssignLeadershipDto = {
        roleTemplateId: roleId,
        memberId,
        scopeEntity,
        scopeId: scopeEntity === "CHURCH" ? undefined : scopeId,
        startDate,
        endDate: endDate || undefined,
      };
      return LeadershipService.createAssignment(payload);
    },
    onSuccess: () => {
      toast.success("Leadership assignment created");
      queryClient.invalidateQueries({
        queryKey: queryKeys.leadership.all(),
      });
      onClose();
    },
    onError: (e: any) =>
      toast.error(e?.message || "Failed to assign leadership"),
  });

  if (!isOpen) return null;

  const ready =
    !!roleId && !!memberId && (scopeEntity === "CHURCH" || !!scopeId);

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
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Assign Leadership
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Pick a role, a member, and a scope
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
              Role template
            </label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="">— Select role —</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.category} ·{" "}
                  {r.scopeType === "global" ? "global" : "contextual"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Scope
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={scopeEntity}
                onChange={(e) =>
                  setScopeEntity(e.target.value as LeadershipScopeEntity)
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                {SCOPE_ENTITIES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              {scopeEntity !== "CHURCH" && (
                <select
                  value={scopeId}
                  onChange={(e) => setScopeId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                  disabled={scopeLoading}
                >
                  <option value="">
                    {scopeLoading ? "Loading…" : "— Select scope —"}
                  </option>
                  {scopeOptions
                    .filter((o) => o.id !== "placeholder")
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                </select>
              )}
            </div>
            {scopeEntity === "PROJECT" && (
              <p className="text-xs text-[#8F9BB3] mt-1">
                For committee project scopes, paste the project (committee)
                ID here.
              </p>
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
            {members.length === 0 ? (
              <div className="p-6 text-center text-[#8F9BB3]">
                {search ? "No members match" : "Loading members…"}
              </div>
            ) : (
              <ul className="max-h-56 overflow-y-auto divide-y divide-[#EDF1F7]">
                {filteredMembers.slice(0, 100).map((m) => {
                  const fullName =
                    [m.firstName, m.middleName, m.surname]
                      .filter(Boolean)
                      .join(" ") || "(no name)";
                  const isSelected = m.id === memberId;
                  return (
                    <li
                      key={m.id}
                      onClick={() => setMemberId(m.id)}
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

          <div className="grid grid-cols-2 gap-3">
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
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                End date (optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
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
            disabled={!ready || mutation.isPending}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {mutation.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {mutation.isPending ? "Assigning…" : "Assign"}
          </button>
        </div>
      </div>
    </div>
  );
}
