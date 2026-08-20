// hooks/useProjectDetail.ts
"use client";

import { useMemo, useState } from "react";                               // ✅ ADDED
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CommitteesService } from "@/services/committee.service";
import { LeadershipService } from "@/services/leadership.service";
import { queryKeys } from "@/lib/query-keys";   // ✅ ADDED
import type { Project, CommitteeMember, LeadershipAssignment, ProjectHistory } from "@/types/committees.types";
import type { ApiProject } from "@/types/committees-api.types";

// Helper to map API project to UI Project
const mapApiToUIProject = (api: ApiProject): Project => ({
  id: api.id,
  projectName: api.name,
  projectType: api.projectType as any,
  year: api.year,
  committeeSize: api.committeeSize,
  status: api.status === "active" ? "Active" : api.status === "planned" ? "Planned" : "Completed",
  startDate: api.startDate,
  endDate: api.endDate,
  description: api.description,
  progress: api.progressPercent,
});

// Helper to map API member to UI member
const mapApiMemberToUIMember = (api: CommitteeMember): CommitteeMember => ({
  ...api,
  initials: api.initials || api.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2),
  avatarColor: api.avatarColor || `hsl(${parseInt(api.id.slice(0,8),16) % 360}, 70%, 55%)`,
});

// ❌ REMOVED extractLeadership – no longer needed

export function useProjectDetail(projectId: string) {
  const queryClient = useQueryClient();

  // ✅ ADDED: modal state (moved from page to hook)
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedLeaderRole, setSelectedLeaderRole] = useState<string | null>(null);

  // Query: project details
  const { data: apiProject, isLoading: projectLoading, error: projectError } = useQuery({
    queryKey: queryKeys.committees.detail(projectId),
    queryFn: () => CommitteesService.getProjectById(projectId),
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
  });

  // Query: committee members
  const { data: apiMembers, isLoading: membersLoading } = useQuery({
    queryKey: queryKeys.committees.members(projectId),
    queryFn: () => CommitteesService.getProjectMembers(projectId),
    enabled: !!projectId,
    staleTime: 2 * 60 * 1000,
  });

  // ✅ NEW: fetch real leadership assignments for this committee
  const { data: leadershipResp, isLoading: leadershipLoading } = useQuery({
    queryKey: queryKeys.leadership.assignments({ scopeEntity: "PROJECT", scopeId: projectId } as any),
    queryFn: () => LeadershipService.getAssignments({
      scopeEntity: "PROJECT",
      scopeId: projectId,
    }),
    enabled: !!projectId,
    staleTime: 2 * 60 * 1000,
  });

  const project = apiProject ? mapApiToUIProject(apiProject) : null;
  const members: CommitteeMember[] = apiMembers ? apiMembers.map(mapApiMemberToUIMember) : [];

  // ✅ leadership now comes from real API; resp.data is array of LeadershipAssignment
  // In useProjectDetail.ts, inside the hook:
const leadership = useMemo(() => {
  const assignments = leadershipResp || [];
  const requiredRoles = ["Chairperson", "Secretary", "Coordinator"];
  const roleMap = new Map();
  
  assignments.forEach((assign: any) => {
    const roleName = assign.role?.name;
    if (roleName && requiredRoles.includes(roleName)) {
      roleMap.set(roleName, {
        roleId: assign.id,
        roleName: roleName,
        isAssigned: true,
        memberId: assign.memberId,
        memberName: assign.memberName,
        memberEmail: assign.memberEmail,
        memberPhone: assign.memberPhone,
        memberUnit: assign.memberUnit || "", // may still be missing
        tenureStart: assign.startDate,
        tenureEnd: assign.endDate,
        statusBadge: assign.statusBadge,
        daysUntilExpiry: assign.daysUntilExpiry,
      });
    }
  });
  
  return requiredRoles.map(roleName => {
    if (roleMap.has(roleName)) return roleMap.get(roleName);
    return {
      roleId: roleName,
      roleName: roleName,
      isAssigned: false,
    };
  });
}, [leadershipResp]);

  // History – mock for now (replace when endpoint available)
  const history: ProjectHistory[] = [];

  const isLoading = projectLoading || membersLoading || leadershipLoading;
  const isError = !!projectError;

  // ---------- Mutations ----------
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) => {
      const payload: any = {};
      if (data.projectName) payload.name = data.projectName;
      if (data.projectType) payload.projectType = data.projectType;
      if (data.year) payload.year = data.year;
      if (data.description !== undefined) payload.description = data.description;
      if (data.startDate) payload.startDate = data.startDate;
      if (data.endDate !== undefined) payload.endDate = data.endDate;
      if (data.status) payload.status = data.status === "Active" ? "active" : data.status === "Planned" ? "planned" : "completed";
      return CommitteesService.updateProject(id, payload);
    },
    onSuccess: () => {
      toast.success("Project updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.detail(projectId) });
    },
    onError: (error: any) => toast.error(error.message || "Update failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => CommitteesService.deleteProject(projectId),
    onSuccess: () => {
      toast.success("Project archived");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
    },
    onError: (error: any) => toast.error(error.message || "Delete failed"),
  });

  const completeMutation = useMutation({
    mutationFn: () => CommitteesService.completeProject(projectId),
    onSuccess: () => {
      toast.success("Project marked completed");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
    },
    onError: (error: any) => toast.error(error.message || "Failed to complete"),
  });

  const assignMemberMutation = useMutation({
    mutationFn: ({ memberId, startDate }: { memberId: string; startDate: string }) =>
      CommitteesService.assignMember(projectId, { memberId, startDate }),
    onSuccess: () => {
      toast.success("Member added");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.members(projectId) });
      setSelectedMemberId(null);
    },
    onError: (error: any) => toast.error(error.message || "Failed to add member"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => CommitteesService.removeMember(projectId, memberId),
    onSuccess: () => {
      toast.success("Member removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.members(projectId) });
      setSelectedMemberId(null);
    },
    onError: (error: any) => toast.error(error.message || "Failed to remove member"),
  });

  // ✅ REPLACED: leadership mutations using LeadershipService
  const assignLeadershipMutation = useMutation({
    mutationFn: ({ roleTemplateId, memberId, startDate, endDate }: any) =>
      LeadershipService.createAssignment({
        roleTemplateId,
        memberId,
        scopeEntity: "PROJECT",
        scopeId: projectId,
        startDate,
        endDate,
      }),
    onSuccess: () => {
      toast.success("Leadership assigned");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
      setSelectedLeaderRole(null);
    },
    onError: (error: any) => toast.error(error.message || "Failed to assign leadership"),
  });

  // ✅ ADDED: update leadership (e.g., to end tenure early)
  const updateLeadershipMutation = useMutation({
    mutationFn: ({ assignmentId, leadershipStatus, endReason, endDate }: any) =>
      LeadershipService.updateAssignment(assignmentId, { leadershipStatus, endReason, endDate }),
    onSuccess: () => {
      toast.success("Leadership updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (error: any) => toast.error(error.message || "Failed to update leadership"),
  });

  // ✅ ADDED: delete leadership (hard delete, superadmin only)
  const deleteLeadershipMutation = useMutation({
    mutationFn: (assignmentId: string) => LeadershipService.deleteAssignment(assignmentId),
    onSuccess: () => {
      toast.success("Leadership removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.leadership.all() });
    },
    onError: (error: any) => toast.error(error.message || "Failed to delete leadership"),
  });

  // Helper: soft end leadership
  const endLeadership = (assignmentId: string, reason: string = "manual_end") => {
    updateLeadershipMutation.mutate({ assignmentId, leadershipStatus: "ended", endReason: reason });
  };

  return {
    // Data
    project,
    history,
    leadership,
    members,
    isLoading,
    isError,
    // Modal state
    selectedMemberId,
    setSelectedMemberId,
    selectedLeaderRole,
    setSelectedLeaderRole,
    // Actions
    updateProject: (data: { id: string; data: Partial<Project> }) => updateMutation.mutate(data),
    deleteProject: () => deleteMutation.mutate(),
    completeProject: () => completeMutation.mutate(),
    assignMember: (payload: { memberId: string; startDate: string }) => assignMemberMutation.mutate(payload),
    removeMember: (memberId: string) => removeMemberMutation.mutate(memberId),
    assignLeadership: (payload: any) => assignLeadershipMutation.mutate(payload),
    endLeadership,
    updateLeadership: (payload: any) => updateLeadershipMutation.mutate(payload),
    deleteLeadership: (assignmentId: string) => deleteLeadershipMutation.mutate(assignmentId),
  };
}