"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Users,
  Crown,
  Grid3x3,
  ClipboardCheck,
  TrendingUp,
  Download,
  Calendar,
  Target,
  Sheet,
  PieChart,
  Loader2,
  FileDown,
  Filter,
} from "lucide-react";

import styles from "@/styles/reports.module.css";
import ReportsSkeleton from "@/components/dashboard/reports/ReportsSkeleton";
import {
  useReportsOverview,
  useReportsHistory,
  useGenerateReport,
} from "@/hooks/useReports";
import { queryKeys } from "@/lib/query-keys";
import { useQueryClient } from "@tanstack/react-query";

const CATEGORIES = [
  {
    id: "membership",
    title: "Membership Reports",
    description: "Member directories, demographics, and statistics",
    icon: Users,
    bgClass: "bg-blue-50",
    textClass: "text-blue-600",
  },
  {
    id: "band-unit",
    title: "Band & Unit Reports",
    description: "Band rosters, unit members, participation",
    icon: Grid3x3,
    bgClass: "bg-indigo-50",
    textClass: "text-indigo-600",
  },
  {
    id: "leadership",
    title: "Leadership Reports",
    description: "Leaders, tenure tracking, expiring assignments",
    icon: Crown,
    bgClass: "bg-purple-50",
    textClass: "text-purple-600",
  },
  {
    id: "class",
    title: "Class Reports",
    description: "Pre-Youth, Baptismal, ETS class progress",
    icon: FileText,
    bgClass: "bg-green-50",
    textClass: "text-green-600",
  },
  {
    id: "committee",
    title: "Committee Reports",
    description: "Committee projects and member participation",
    icon: Grid3x3,
    bgClass: "bg-teal-50",
    textClass: "text-teal-600",
  },
  {
    id: "attendance",
    title: "Attendance Reports",
    description: "Service attendance, trends, and statistics",
    icon: ClipboardCheck,
    bgClass: "bg-orange-50",
    textClass: "text-orange-600",
  },
];

const REPORT_TYPES = [
  {
    id: "pdf",
    title: "PDF Reports",
    description: "Professional formatted documents for printing",
    icon: FileText,
    badge: "Print-ready",
    badgeBg: "bg-red-50",
    badgeText: "text-red-700",
  },
  {
    id: "excel",
    title: "Excel / CSV",
    description: "Spreadsheet formats for data analysis",
    icon: Sheet,
    badge: "Data analysis",
    badgeBg: "bg-green-50",
    badgeText: "text-green-700",
  },
  {
    id: "charts",
    title: "Interactive Charts",
    description: "Visual representations with drill-down",
    icon: PieChart,
    badge: "Visual insights",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
  },
];

const DATE_RANGES = [
  { value: "all", label: "All time" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
];

const REPORT_TYPES_BY_CATEGORY: Record<string, string[]> = {
  membership: ["Member Directory", "Demographics", "Growth Summary"],
  "band-unit": ["Band Roster", "Unit Roster", "Participation Summary"],
  leadership: [
    "Active Leaders",
    "Expiring Tenure",
    "Leadership Participation",
  ],
  class: ["Class Attendance", "Class Completion", "Ready for Graduation"],
  committee: ["Project Status", "Member Participation"],
  attendance: ["Service Attendance", "Trend Analysis", "Top Service Times"],
};

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const overview = useReportsOverview();
  const history = useReportsHistory();
  const generateReport = useGenerateReport();

  const [selectedCategory, setSelectedCategory] = useState("membership");
  const [reportType, setReportType] = useState("directory");
  const [exportFormat, setExportFormat] = useState<"PDF" | "Excel" | "CSV">(
    "PDF",
  );
  const [dateRange, setDateRange] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");

  /**
   * When the user picks a different category, default the report type
   * to the first type available for that category so the form always
   * has a sensible combination.
   */
  const onCategoryChange = (id: string) => {
    setSelectedCategory(id);
    const options = REPORT_TYPES_BY_CATEGORY[id];
    if (options?.length) setReportType(options[0]);
  };

  const handleGenerate = async () => {
    await generateReport.mutateAsync({
      category: selectedCategory,
      type: reportType,
      dateRange: dateRange === "all" ? undefined : dateRange,
      exportFormat:
        exportFormat === "Excel" ? "Excel" : exportFormat,
      filters: statusFilter ? { status: statusFilter } : undefined,
    });
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.history() });
  };

  if (overview.isLoading) {
    return <ReportsSkeleton />;
  }

  const stats = overview.data;
  const historyItems = history.data ?? [];
  const availableReportTypes =
    REPORT_TYPES_BY_CATEGORY[selectedCategory] ?? [];

  return (
    <div className={styles.pageWrapper}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIconBox}>
            <FileText className="w-7 h-7 text-blue-600" />
          </div>
          <div>
            <h1 className={styles.headerTitle}>Reports</h1>
            <p className={styles.headerSubtitle}>Data insights and exports</p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>Total Members</p>
            <p className={styles.statValue}>
              {stats?.totalMembers.toLocaleString() ?? "—"}
            </p>
            <p className={styles.statSubtext}>Active members registered</p>
          </div>
          <div className={`${styles.statIconBox} bg-blue-50`}>
            <Users className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>Active Leaders</p>
            <p className={styles.statValue}>
              {stats?.activeLeaders.toLocaleString() ?? "—"}
            </p>
            <p className={styles.statSubtext}>Across all units</p>
          </div>
          <div className={`${styles.statIconBox} bg-purple-50`}>
            <Crown className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>Active Bands + Units</p>
            <p className={styles.statValue}>
              {stats?.activeBandsAndUnits.toLocaleString() ?? "—"}
            </p>
            <p className={styles.statSubtext}>Combined structure</p>
          </div>
          <div className={`${styles.statIconBox} bg-green-50`}>
            <Grid3x3 className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>Attendance Records</p>
            <p className={styles.statValue}>
              {stats?.attendanceRecords.toLocaleString() ?? "—"}
            </p>
            <p className={styles.statSubtext}>Total records this year</p>
          </div>
          <div className={`${styles.statIconBox} bg-orange-50`}>
            <ClipboardCheck className="w-6 h-6 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Generate Report Form */}
      <div className={styles.quickStatsCard}>
        <h2 className={styles.sectionTitle}>Generate Report</h2>
        <p className={styles.sectionSubtitle}>
          Pick a category, type, date range, and format, then export
        </p>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4">
          <div>
            <label className="block text-xs font-medium text-[#8F9BB3] mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#8F9BB3] mb-1">
              Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {availableReportTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#8F9BB3] mb-1">
              Date range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {DATE_RANGES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#8F9BB3] mb-1">
              Format
            </label>
            <select
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(e.target.value as "PDF" | "Excel" | "CSV")
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="PDF">PDF</option>
              <option value="Excel">Excel</option>
              <option value="CSV">CSV</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#8F9BB3] mb-1">
              Status filter (optional)
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              <option value="">No status filter</option>
              <option value="Active">Active only</option>
              <option value="Suspended">Suspended only</option>
              <option value="Overgrown">Overgrown only</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleGenerate}
            disabled={generateReport.isPending}
            className={styles.primaryBtn}
          >
            {generateReport.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {generateReport.isPending
              ? "Generating…"
              : "Generate Report"}
          </button>
          <span className="text-xs text-[#8F9BB3] inline-flex items-center gap-1">
            <Filter className="w-3 h-3" />
            The backend applies category, type, dateRange and filters server-side.
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className={styles.quickStatsCard}>
          <div className={styles.quickStatsGrid}>
            <div className={styles.quickStatItem}>
              <div className={`${styles.quickStatIconBox} bg-blue-50`}>
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className={styles.quickStatLabel}>Last Report Generated</p>
                <p className={styles.quickStatValue}>
                  {stats.lastReportGenerated || "Never"}
                </p>
              </div>
            </div>
            <div className={styles.quickStatItem}>
              <div className={`${styles.quickStatIconBox} bg-green-50`}>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className={styles.quickStatLabel}>Reports This Month</p>
                <p className={styles.quickStatValue}>
                  {stats.reportsThisMonth} Generated
                </p>
              </div>
            </div>
            <div className={styles.quickStatItem}>
              <div className={`${styles.quickStatIconBox} bg-purple-50`}>
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className={styles.quickStatLabel}>Most Generated</p>
                <p className={styles.quickStatValue}>
                  {stats.mostGenerated || "—"}
                </p>
              </div>
            </div>
            <div className={styles.quickStatItem}>
              <div className={`${styles.quickStatIconBox} bg-orange-50`}>
                <Download className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className={styles.quickStatLabel}>Total Exports</p>
                <p className={styles.quickStatValue}>
                  {stats.totalExports} This Year
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Categories */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Report Categories</h2>
          <p className={styles.sectionSubtitle}>
            Browse and generate reports by category
          </p>
        </div>
        <div className={styles.categoriesGrid}>
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <div key={category.id} className={styles.categoryCard}>
                <div className={styles.categoryHeader}>
                  <div className={styles.categoryHeaderTop}>
                    <div className={`${styles.categoryIconBox} ${category.bgClass}`}>
                      <Icon className={`w-6 h-6 ${category.textClass}`} />
                    </div>
                    <Badge className={`${category.bgClass} ${category.textClass} border-0`}>
                      {category.id}
                    </Badge>
                  </div>
                  <h3 className={styles.categoryTitle}>{category.title}</h3>
                  <p className={styles.categoryDescription}>
                    {category.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent History */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Report History</h2>
          <p className={styles.sectionSubtitle}>
            Recently generated reports from the backend
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
          {history.isLoading ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Loading history...
            </div>
          ) : historyItems.length === 0 ? (
            <div className="p-8 text-center text-[#8F9BB3]">
              <FileText className="w-12 h-12 mx-auto mb-3" />
              <p>No reports generated yet</p>
              <p className="text-xs mt-1">
                Use the form above to generate one
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#F7F9FC] border-b border-[#EDF1F7]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Format
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#8F9BB3]">
                    Generated
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#8F9BB3]">
                    File
                  </th>
                </tr>
              </thead>
              <tbody>
                {historyItems.map((h) => (
                  <tr
                    key={h.id}
                    className="border-b border-[#EDF1F7] last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-[#222B45]">
                      {h.title}
                    </td>
                    <td className="px-4 py-3 text-sm capitalize">
                      {h.category ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-sm uppercase">
                      {h.format ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(h.generatedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {/* Backend currently doesn't expose /reports/{id}/download */}
                      {/* We surface the file metadata; re-download not yet available */}
                      {h.format ? (
                        <Badge className="bg-[#F7F9FC] text-[#8F9BB3] border-0 gap-1">
                          <FileDown className="w-3 h-3" /> {h.format}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Available Report Types */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Available Report Types</h2>
          <p className={styles.sectionSubtitle}>
            All reports can be exported in multiple formats
          </p>
        </div>
        <div className={styles.reportTypesGrid}>
          {REPORT_TYPES.map((type) => {
            const Icon = type.icon;
            return (
              <div key={type.id} className={styles.reportTypeCard}>
                <div className={`${styles.reportTypeIconBox} ${type.badgeBg}`}>
                  <Icon className={`w-5 h-5 ${type.badgeText}`} />
                </div>
                <div className={styles.reportTypeContent}>
                  <h4 className={styles.reportTypeTitle}>{type.title}</h4>
                  <p className={styles.reportTypeDescription}>
                    {type.description}
                  </p>
                  <Badge className={`${type.badgeBg} ${type.badgeText} border-0`}>
                    {type.badge}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
