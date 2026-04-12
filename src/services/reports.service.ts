/**
 * reports.service.ts
 *
 * API service layer for the Reporting module.
 * All methods return raw data — React Query handles
 * caching, loading states, and error states.
 *
 * TODO: Replace mock implementations with real API calls when backend is ready.
 */

import type {
  ReportCategory,
  SummaryStat,
  QuickReport,
  ReportType,
  ReportsStats,
  QuickAccessStats,
} from "@/types/reports.types";

// Mock data
const MOCK_SUMMARY_STATS: SummaryStat[] = [
  {
    title: "Total Members",
    value: "2,847",
    subtitle: "Active members registered",
    iconColor: "text-blue-600",
    iconBgColor: "bg-blue-50",
  },
  {
    title: "Active Leaders",
    value: "156",
    subtitle: "Across all units and committees",
    iconColor: "text-purple-600",
    iconBgColor: "bg-purple-50",
  },
  {
    title: "Active Bands and Units",
    value: "24",
    subtitle: "12 bands • 12 units",
    iconColor: "text-green-600",
    iconBgColor: "bg-green-50",
  },
  {
    title: "Attendance Records",
    value: "1,248",
    subtitle: "Total records this year",
    iconColor: "text-orange-600",
    iconBgColor: "bg-orange-50",
  },
];

const MOCK_REPORT_CATEGORIES: ReportCategory[] = [
  {
    id: "membership",
    title: "Membership Reports",
    description:
      "Member directories, demographics, contact lists, birthday reports, and membership statistics",
    iconColor: "text-blue-600",
    iconBgColor: "bg-blue-50",
    reportCount: 8,
  },
  {
    id: "band-unit",
    title: "Band and Unit Reports",
    description:
      "Band rosters, unit member lists, participation statistics, and organizational structure",
    iconColor: "text-indigo-600",
    iconBgColor: "bg-indigo-50",
    reportCount: 6,
  },
  {
    id: "leadership",
    title: "Leadership Reports",
    description:
      "Leadership roster, tenure tracking, expiring terms, succession planning, and audit logs",
    iconColor: "text-purple-600",
    iconBgColor: "bg-purple-50",
    reportCount: 7,
  },
  {
    id: "class",
    title: "Class Reports",
    description:
      "Pre-Youth, Baptismal, and ETS class reports, batch statistics, graduation records",
    iconColor: "text-green-600",
    iconBgColor: "bg-green-50",
    reportCount: 5,
  },
  {
    id: "committee",
    title: "Committee Reports",
    description:
      "Committee rosters, meeting attendance, project reports, and performance metrics",
    iconColor: "text-teal-600",
    iconBgColor: "bg-teal-50",
    reportCount: 6,
  },
  {
    id: "attendance",
    title: "Attendance Reports",
    description:
      "Service attendance, trends analysis, comparative reports, and attendance statistics",
    iconColor: "text-orange-600",
    iconBgColor: "bg-orange-50",
    reportCount: 9,
  },
];

const MOCK_QUICK_REPORTS: QuickReport[] = [
  {
    id: "qr1",
    title: "Member Directory",
    description: "Complete list of all active members",
    category: "membership",
    iconColor: "text-blue-600",
    iconBgColor: "bg-blue-50",
    badge: {
      text: "Popular",
      color: "text-green-700",
      bgColor: "bg-green-50",
    },
    isPopular: true,
  },
  {
    id: "qr2",
    title: "Attendance Summary",
    description: "Monthly attendance statistics and trends",
    category: "attendance",
    iconColor: "text-orange-600",
    iconBgColor: "bg-orange-50",
    badge: {
      text: "Popular",
      color: "text-green-700",
      bgColor: "bg-green-50",
    },
    isPopular: true,
  },
  {
    id: "qr3",
    title: "Leadership Roster",
    description: "Current leaders with tenure information",
    category: "leadership",
    iconColor: "text-purple-600",
    iconBgColor: "bg-purple-50",
    badge: {
      text: "Recent",
      color: "text-yellow-700",
      bgColor: "bg-yellow-50",
    },
    isRecent: true,
  },
  {
    id: "qr4",
    title: "Class Enrollment",
    description: "Active batches and student statistics",
    category: "class",
    iconColor: "text-green-600",
    iconBgColor: "bg-green-50",
    badge: {
      text: "Recent",
      color: "text-yellow-700",
      bgColor: "bg-yellow-50",
    },
    isRecent: true,
  },
  {
    id: "qr5",
    title: "Band Participation",
    description: "Band membership and activity levels",
    category: "band-unit",
    iconColor: "text-indigo-600",
    iconBgColor: "bg-indigo-50",
    badge: {
      text: "New",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
    },
    isNew: true,
  },
  {
    id: "qr6",
    title: "Committee Overview",
    description: "All committees and their members",
    category: "committee",
    iconColor: "text-teal-600",
    iconBgColor: "bg-teal-50",
    badge: {
      text: "New",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
    },
    isNew: true,
  },
];

const MOCK_REPORT_TYPES: ReportType[] = [
  {
    id: "pdf",
    title: "PDF Reports",
    description: "Professional formatted documents for printing and sharing",
    formats: ["PDF"],
    badge: "Print-ready",
    badgeColor: "text-red-700",
    badgeBgColor: "bg-red-50",
  },
  {
    id: "excel",
    title: "Excel/CSV",
    description: "Spreadsheet formats for data analysis and manipulation",
    formats: ["Excel", "CSV"],
    badge: "Data analysis",
    badgeColor: "text-green-700",
    badgeBgColor: "bg-green-50",
  },
  {
    id: "charts",
    title: "Interactive Charts",
    description: "Visual representations with drill-down capabilities",
    formats: ["Chart", "Graph"],
    badge: "Visual insights",
    badgeColor: "text-blue-700",
    badgeBgColor: "bg-blue-50",
  },
];

const MOCK_REPORTS_STATS: ReportsStats = {
  totalReportsGenerated: 42,
  reportsThisMonth: 42,
  mostGeneratedCategory: "Attendance Reports",
  totalExports: 156,
  lastReportDate: "Today",
  lastReportTime: "09:45 AM",
};

const MOCK_QUICK_ACCESS_STATS: QuickAccessStats = {
  memberCount: 2847,
  activeLeaders: 156,
  activeBandsUnits: 24,
  attendanceRecords: 1248,
};

export class ReportsService {
  /**
   * getSummaryStats
   * Returns summary statistics for the reports dashboard.
   */
  static async getSummaryStats(): Promise<SummaryStat[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_SUMMARY_STATS;
  }

  /**
   * getReportCategories
   * Returns all report categories.
   */
  static async getReportCategories(): Promise<ReportCategory[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_REPORT_CATEGORIES;
  }

  /**
   * getQuickReports
   * Returns quick access reports.
   */
  static async getQuickReports(): Promise<QuickReport[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_QUICK_REPORTS;
  }

  /**
   * getReportTypes
   * Returns available report export types.
   */
  static async getReportTypes(): Promise<ReportType[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_REPORT_TYPES;
  }

  /**
   * getReportsStats
   * Returns reports statistics.
   */
  static async getReportsStats(): Promise<ReportsStats> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_REPORTS_STATS;
  }

  /**
   * getQuickAccessStats
   * Returns quick access statistics.
   */
  static async getQuickAccessStats(): Promise<QuickAccessStats> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_QUICK_ACCESS_STATS;
  }

  /**
   * generateReport
   * Generates a report for a specific category.
   *
   * TODO: Replace with real API call:
   * const response = await api.post("/reports/generate", { categoryId, format });
   * return response.data;
   */
  static async generateReport(categoryId: string, format: string): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const csvContent = `Report generated for ${categoryId} in ${format} format`;
    return new Blob([csvContent], { type: "application/pdf" });
  }

  /**
   * exportAllReports
   * Exports all available reports.
   *
   * TODO: Replace with real API call:
   * const response = await api.get("/reports/export-all");
   * return response.data;
   */
  static async exportAllReports(): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const csvContent = "Full archive report export";
    return new Blob([csvContent], { type: "application/zip" });
  }
}