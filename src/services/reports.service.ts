// services/reports.service.ts
// Live API: /reports/overview, /reports/history, /reports/generate
// Source: docs/api/openapi.json

import { api } from "@/lib/api";
import type {
  ReportOverviewDto,
  GenerateReportDto,
  ReportHistoryItem,
} from "@/types/reports-api.types";

export class ReportsService {
  private static BASE_URL = "/reports";

  /**
   * GET /reports/overview
   */
  static async getOverview(): Promise<ReportOverviewDto> {
    const response = await api.get(`${this.BASE_URL}/overview`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch reports overview");
    }
    return response.data as ReportOverviewDto;
  }

  /**
   * GET /reports/history
   */
  static async getHistory(): Promise<ReportHistoryItem[]> {
    const response = await api.get(`${this.BASE_URL}/history`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch reports history");
    }
    return (response.data as ReportHistoryItem[]) ?? [];
  }

  /**
   * POST /reports/generate
   * Required: category, type, exportFormat
   * Returns a Blob for download.
   */
  static async generateReport(payload: GenerateReportDto): Promise<Blob> {
    const response = await api.post(`${this.BASE_URL}/generate`, payload, {
      responseType: "blob",
    });
    if (!response.success) {
      throw new Error(response.message || "Failed to generate report");
    }
    return response.data as Blob;
  }
}
