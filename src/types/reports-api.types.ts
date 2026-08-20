// src/types/reports-api.types.ts

export type ReportExportFormat = "PDF" | "Excel" | "CSV";

export interface ReportOverviewDto {
  totalMembers: number;
  activeLeaders: number;
  activeBandsAndUnits: number;
  attendanceRecords: number;
  lastReportGenerated: string;
  reportsThisMonth: number;
  mostGenerated: string;
  totalExports: number;
}

export interface GenerateReportDto {
  category: string;
  type: string;
  dateRange?: string;
  exportFormat: ReportExportFormat;
  filters?: Record<string, unknown>;
}

export interface ReportHistoryItem {
  id: string;
  title: string;
  category?: string;
  type?: string;
  format?: ReportExportFormat;
  generatedAt: string;
  generatedBy?: string;
  [k: string]: unknown;
}
