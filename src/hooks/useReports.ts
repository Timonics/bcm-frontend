// hooks/useReports.ts
"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ReportsService } from "@/services/reports.service";
import type {
  ReportOverviewDto,
  ReportHistoryItem,
  GenerateReportDto,
} from "@/types/reports-api.types";
import { queryKeys } from "@/lib/query-keys";

export function useReportsOverview() {
  return useQuery({
    queryKey: queryKeys.reports.overview(),
    queryFn: () => ReportsService.getOverview(),
  });
}

export function useReportsHistory() {
  return useQuery({
    queryKey: queryKeys.reports.history(),
    queryFn: () => ReportsService.getHistory(),
  });
}

export function useGenerateReport() {
  return useMutation({
    mutationFn: (payload: GenerateReportDto) => ReportsService.generateReport(payload),
    onSuccess: (blob, variables) => {
      const ext = variables.exportFormat.toLowerCase();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report_${variables.category}_${variables.type}_${new Date().toISOString().slice(0, 10)}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Report generated and downloaded");
    },
    onError: (e: any) =>
      toast.error(e?.message || "Failed to generate report"),
  });
}

// Fallback re-exports for backwards compatibility
export type { ReportOverviewDto, ReportHistoryItem, GenerateReportDto };
