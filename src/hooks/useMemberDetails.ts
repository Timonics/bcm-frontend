"use client";

import { useQuery } from "@tanstack/react-query";
import { MemberService } from "@/services/members.service";

export function useMemberDetail(memberId: string) {
  return useQuery({
    queryKey: ["member", memberId],
    queryFn: () => MemberService.getMemberById(memberId),
    enabled: !!memberId,
    staleTime: 5 * 60 * 1000,
  });
}
