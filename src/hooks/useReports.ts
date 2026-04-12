/**
 * useReports.ts
 *
 * Custom hook for managing reports data.
 * Uses React Query for caching, loading states.
 * Handles data fetching for report categories, stats, and quick reports.
 */

import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ReportsService } from "@/services/reports.service";
import type {
  ReportCategory,
  SummaryStat,
  QuickReport,
  ReportType,
  ReportsStats,
  QuickAccessStats,
} from "@/types/reports.types";

export function useReports() {
  // State for tracking selected category/report
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  // Fetch summary statistics
  const {
    data: summaryStats = [],
    isLoading: isLoadingStats,
    isError: isStatsError,
  } = useQuery({
    queryKey: ["reports-summary-stats"],
    queryFn: () => ReportsService.getSummaryStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch report categories
  const {
    data: reportCategories = [],
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["reports-categories"],
    queryFn: () => ReportsService.getReportCategories(),
    staleTime: 10 * 60 * 1000,
  });

  // Fetch quick reports
  const {
    data: quickReports = [],
    isLoading: isLoadingQuickReports,
    isError: isQuickReportsError,
  } = useQuery({
    queryKey: ["reports-quick"],
    queryFn: () => ReportsService.getQuickReports(),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch report types
  const {
    data: reportTypes = [],
    isLoading: isLoadingReportTypes,
    isError: isReportTypesError,
  } = useQuery({
    queryKey: ["reports-types"],
    queryFn: () => ReportsService.getReportTypes(),
    staleTime: 10 * 60 * 1000,
  });

  // Fetch reports statistics
  const {
    data: reportsStats,
    isLoading: isLoadingReportsStats,
    isError: isReportsStatsError,
  } = useQuery({
    queryKey: ["reports-stats"],
    queryFn: () => ReportsService.getReportsStats(),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch quick access statistics
  const {
    data: quickAccessStats,
    isLoading: isLoadingQuickAccessStats,
    isError: isQuickAccessStatsError,
  } = useQuery({
    queryKey: ["reports-quick-stats"],
    queryFn: () => ReportsService.getQuickAccessStats(),
    staleTime: 5 * 60 * 1000,
  });

  // Generate report mutation
  const generateReportMutation = useMutation({
    mutationFn: ({ categoryId, format }: { categoryId: string; format: string }) =>
      ReportsService.generateReport(categoryId, format),
    onSuccess: (data, variables) => {
      // Create download link for the generated report
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${variables.categoryId}_report.${variables.format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  });

  // Export all reports mutation
  const exportAllMutation = useMutation({
    mutationFn: () => ReportsService.exportAllReports(),
    onSuccess: (data) => {
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "all_reports_export.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  });

  // Default stats object for loading state
  const defaultReportsStats: ReportsStats = {
    totalReportsGenerated: 0,
    reportsThisMonth: 0,
    mostGeneratedCategory: "",
    totalExports: 0,
    lastReportDate: "",
    lastReportTime: "",
  };

  const defaultQuickAccessStats: QuickAccessStats = {
    memberCount: 0,
    activeLeaders: 0,
    activeBandsUnits: 0,
    attendanceRecords: 0,
  };

  const isLoading =
    isLoadingStats ||
    isLoadingCategories ||
    isLoadingQuickReports ||
    isLoadingReportTypes ||
    isLoadingReportsStats ||
    isLoadingQuickAccessStats;

  const isError =
    isStatsError ||
    isCategoriesError ||
    isQuickReportsError ||
    isReportTypesError ||
    isReportsStatsError ||
    isQuickAccessStatsError;

  return {
    // Data
    summaryStats,
    reportCategories,
    quickReports,
    reportTypes,
    reportsStats: reportsStats || defaultReportsStats,
    quickAccessStats: quickAccessStats || defaultQuickAccessStats,

    // Loading states
    isLoading,
    isError,

    // Individual loading states
    isLoadingStats,
    isLoadingCategories,
    isLoadingQuickReports,
    isLoadingReportTypes,
    isLoadingReportsStats,
    isLoadingQuickAccessStats,

    // Selected state
    selectedCategory,
    setSelectedCategory,
    selectedReport,
    setSelectedReport,

    // Actions
    generateReport: (categoryId: string, format: string) =>
      generateReportMutation.mutate({ categoryId, format }),
    exportAllReports: () => exportAllMutation.mutate(),

    // Mutation states
    isGenerating: generateReportMutation.isPending,
    isExporting: exportAllMutation.isPending,

    // Errors
    generateError: generateReportMutation.error,
    exportError: exportAllMutation.error,
  };
}