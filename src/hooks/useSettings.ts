// hooks/useSettings.ts
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SettingsService } from "@/services/settings.service";
import type { SettingsModule, SettingsPayload } from "@/types/settings-api.types";
import { queryKeys } from "@/lib/query-keys";

export function useSettings(module: SettingsModule) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<SettingsPayload>({});

  const settings = useQuery({
    queryKey: queryKeys.settings[module === "general" ? "general" :
              module === "attendance" ? "attendance" :
              module === "attendance-rules" ? "attendanceRules" :
              module === "band-overgrowth" ? "bandOvergrowth" :
              module === "leadership-tenure" ? "leadershipTenure" :
              module === "membership-rules" ? "membershipRules" :
              "notificationRules"](),
    queryFn: () => SettingsService.getSettings(module),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: SettingsPayload) =>
      SettingsService.updateSettings(module, payload),
    onSuccess: (data) => {
      toast.success("Settings updated");
      queryClient.setQueryData(
        queryKeys.settings[module === "general" ? "general" :
          module === "attendance" ? "attendance" :
          module === "attendance-rules" ? "attendanceRules" :
          module === "band-overgrowth" ? "bandOvergrowth" :
          module === "leadership-tenure" ? "leadershipTenure" :
          module === "membership-rules" ? "membershipRules" :
          "notificationRules"](),
        data,
      );
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update settings"),
  });

  return {
    settings: settings.data ?? {},
    draft,
    setDraft,
    isLoading: settings.isLoading,
    error: settings.error,
    saveSettings: updateMutation.mutateAsync,
    isSaving: updateMutation.isPending,
  };
}
