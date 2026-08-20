"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MemberService } from "@/services/members.service";
import type { UpdateMemberPayload } from "@/types/member-api.types";
import { queryKeys } from "@/lib/query-keys";

export function useMemberDetail(memberId: string) {
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: queryKeys.members.detail(memberId),
    queryFn: () => MemberService.getMemberById(memberId),
    enabled: !!memberId,
    staleTime: 30_000,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateMemberPayload) =>
      MemberService.updateMember(memberId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.members.detail(memberId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.members.overview() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => MemberService.deleteMember(memberId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.members.detail(memberId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.members.overview() });
    },
  });

  return {
    ...detail,
    updateMember: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteMember: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
