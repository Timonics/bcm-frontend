// hooks/useClasses.ts
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClassesService } from "@/services/classes.service";
import type {
  ClassType,
  ClassBatchOverviewDto,
  ClassBatchDetailDto,
  ClassOverviewResponseDto,
  CreateClassBatchDto,
  UpdateClassBatchDto,
  UpdateBatchStatusDto,
  AddClassMemberDto,
  UpdateEnrollmentStatusDto,
  ApproveEnrollmentDto,
  AssignClassLeadershipDto,
} from "@/types/classes-api.types";
import { queryKeys } from "@/lib/query-keys";

export const CLASS_TYPES: { value: ClassType; label: string }[] = [
  { value: "PREYOUTH", label: "Pre-Youth" },
  { value: "BAPTISMAL", label: "Baptismal" },
  { value: "ETS", label: "ETS" },
];

export function useClassBatches(type: ClassType) {
  const queryClient = useQueryClient();

  const batches = useQuery({
    queryKey: queryKeys.classes.list(type, {}),
    queryFn: () => ClassesService.getBatches(type),
  });

  const overview = useQuery({
    queryKey: queryKeys.classes.overview(type),
    queryFn: () => ClassesService.getOverview(type),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateClassBatchDto) =>
      ClassesService.createBatch(type, payload),
    onSuccess: () => {
      toast.success("Batch created");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.list(type, {}) });
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.overview(type) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create batch"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ClassesService.deleteBatch(type, id),
    onSuccess: () => {
      toast.success("Batch deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.list(type, {}) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete batch"),
  });

  return {
    batches: batches.data ?? [],
    isLoading: batches.isLoading,
    error: batches.error,
    overview: overview.data ?? {
      activeBatches: 0,
      membersInClasses: 0,
      readyForGraduation: 0,
      pendingApprovals: 0,
    },
    createBatch: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteBatch: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

export function useClassBatchDetail(type: ClassType, batchId: string) {
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: queryKeys.classes.detail(type, batchId),
    queryFn: () => ClassesService.getBatchById(type, batchId),
    enabled: !!batchId,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateClassBatchDto) =>
      ClassesService.updateBatch(type, batchId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.classes.detail(type, batchId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.list(type, {}) });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (payload: UpdateBatchStatusDto) =>
      ClassesService.updateBatchStatus(type, batchId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => ClassesService.deleteBatch(type, batchId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.list(type, {}) });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (payload: AddClassMemberDto) =>
      ClassesService.addMember(type, batchId, payload),
    onSuccess: () => {
      toast.success("Member added");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.list(type, {}) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add member"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => ClassesService.removeMember(type, batchId, memberId),
    onSuccess: () => {
      toast.success("Member removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to remove member"),
  });

  const updateEnrollmentMutation = useMutation({
    mutationFn: ({ memberId, payload }: { memberId: string; payload: UpdateEnrollmentStatusDto }) =>
      ClassesService.updateEnrollmentStatus(type, batchId, memberId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update enrollment"),
  });

  const approveMutation = useMutation({
    mutationFn: (payload: ApproveEnrollmentDto) =>
      ClassesService.approveEnrollments(type, batchId, payload),
    onSuccess: () => {
      toast.success("Approvals processed");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to approve enrollments"),
  });

  const markReadyMutation = useMutation({
    mutationFn: () => ClassesService.markReadyForGraduation(type, batchId),
    onSuccess: () => {
      toast.success("Members marked ready");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to mark ready"),
  });

  const assignLeadershipMutation = useMutation({
    mutationFn: (payload: AssignClassLeadershipDto) =>
      ClassesService.assignLeadership(type, batchId, payload),
    onSuccess: () => {
      toast.success("Leadership assigned");
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(type, batchId) });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to assign leadership"),
  });

  return {
    ...detail,
    updateBatch: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    deleteBatch: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,
    removeMember: removeMemberMutation.mutateAsync,
    isRemovingMember: removeMemberMutation.isPending,
    updateEnrollment: updateEnrollmentMutation.mutateAsync,
    isUpdatingEnrollment: updateEnrollmentMutation.isPending,
    approveEnrollments: approveMutation.mutateAsync,
    isApproving: approveMutation.isPending,
    markReady: markReadyMutation.mutateAsync,
    isMarkingReady: markReadyMutation.isPending,
    assignLeadership: assignLeadershipMutation.mutateAsync,
    isAssigningLeadership: assignLeadershipMutation.isPending,
  };
}
