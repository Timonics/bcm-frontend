/**
 * reports.types.ts
 *
 * Type definitions for the Reporting module.
 * Includes report categories, summary stats, and report data types.
 */

export type ReportCategoryId =
  | "membership"
  | "band-unit"
  | "leadership"
  | "class"
  | "committee"
  | "attendance";

export interface ReportCategory {
  id: ReportCategoryId;
  title: string;
  description: string;
  iconColor: string;
  iconBgColor: string;
  reportCount: number;
}

export interface SummaryStat {
  title: string;
  value: string | number;
  subtitle: string;
  iconColor: string;
  iconBgColor: string;
}

export interface QuickReport {
  id: string;
  title: string;
  description: string;
  category: ReportCategoryId;
  iconColor: string;
  iconBgColor: string;
  badge: {
    text: string;
    color: string;
    bgColor: string;
  };
  isPopular?: boolean;
  isRecent?: boolean;
  isNew?: boolean;
}

export interface ReportType {
  id: string;
  title: string;
  description: string;
  formats: string[];
  badge: string;
  badgeColor: string;
  badgeBgColor: string;
}

export interface ReportsStats {
  totalReportsGenerated: number;
  reportsThisMonth: number;
  mostGeneratedCategory: string;
  totalExports: number;
  lastReportDate: string;
  lastReportTime: string;
}

export interface QuickAccessStats {
  memberCount: number;
  activeLeaders: number;
  activeBandsUnits: number;
  attendanceRecords: number;
}