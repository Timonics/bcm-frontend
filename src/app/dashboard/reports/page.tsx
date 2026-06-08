"use client";

/**
 * reports/page.tsx — Reporting Overview Dashboard
 *
 * Displays report categories, quick access reports, and report statistics.
 * Uses CSS modules for styling following the project pattern.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Users,
  Crown,
  Music,
  Grid3x3,
  GraduationCap,
  UsersRound,
  ClipboardCheck,
  TrendingUp,
  Download,
  Eye,
  BarChart3,
  ArrowRight,
  Calendar,
  Target,
  PieChart,
  Sheet,
  UserCheck,
} from "lucide-react";

import styles from "@/styles/reports.module.css";
import ReportsSkeleton from "@/components/dashboard/reports/ReportsSkeleton";
import { useReports } from "@/hooks/useReports";
import { cn } from "@/lib/utils";

export default function ReportsPage() {
  const router = useRouter();
  const {
    summaryStats,
    reportCategories,
    quickReports,
    reportTypes,
    reportsStats,
    isLoading,
    generateReport,
    exportAllReports,
    isGenerating,
    isExporting,
  } = useReports();

  const handleViewCategory = (categoryId: string) => {
    router.push(`/dashboard/reports/${categoryId}`);
  };

  const handleViewQuickReport = (reportId: string) => {
    router.push(`/dashboard/reports/view/${reportId}`);
  };

  const handleDownloadQuickReport = (reportId: string) => {
    generateReport(reportId, "PDF");
  };

  const getIconForCategory = (categoryId: string) => {
    switch (categoryId) {
      case "membership":
        return <Users className="w-6 h-6" />;
      case "band-unit":
        return <Music className="w-6 h-6" />;
      case "leadership":
        return <Crown className="w-6 h-6" />;
      case "class":
        return <GraduationCap className="w-6 h-6" />;
      case "committee":
        return <UsersRound className="w-6 h-6" />;
      case "attendance":
        return <ClipboardCheck className="w-6 h-6" />;
      default:
        return <FileText className="w-6 h-6" />;
    }
  };

  const getIconForQuickReport = (categoryId: string) => {
    switch (categoryId) {
      case "membership":
        return <Users className="w-5 h-5" />;
      case "band-unit":
        return <Music className="w-5 h-5" />;
      case "leadership":
        return <Crown className="w-5 h-5" />;
      case "class":
        return <GraduationCap className="w-5 h-5" />;
      case "committee":
        return <UsersRound className="w-5 h-5" />;
      case "attendance":
        return <ClipboardCheck className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getIconForReportType = (typeId: string) => {
    switch (typeId) {
      case "pdf":
        return <FileText className="w-5 h-5" />;
      case "excel":
        return <Sheet className="w-5 h-5" />;
      case "charts":
        return <PieChart className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return <ReportsSkeleton />;
  }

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

        <div className={styles.headerActions}>
          <button
            onClick={exportAllReports}
            className={styles.outlineBtn}
            disabled={isExporting}
          >
            <Download className="w-4 h-4" />
            {isExporting ? "Exporting..." : "Export All"}
          </button>
          <button className={styles.primaryBtn}>
            <BarChart3 className="w-4 h-4" />
            Generate Report
          </button>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <div className={styles.statsGrid}>
        {summaryStats.map((stat, index) => {
          const Icon =
            stat.title === "Total Members"
              ? Users
              : stat.title === "Active Leaders"
                ? Crown
                : stat.title === "Active Bands and Units"
                  ? Grid3x3
                  : ClipboardCheck;
          return (
            <div key={index} className={styles.statCard}>
              <div className={styles.statInfo}>
                <p className={styles.statLabel}>{stat.title}</p>
                <p className={styles.statValue}>{stat.value}</p>
                <p className={styles.statSubtext}>{stat.subtitle}</p>
              </div>
              <div className={`${styles.statIconBox} ${stat.iconBgColor}`}>
                <Icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className={styles.quickStatsCard}>
        <div className={styles.quickStatsGrid}>
          <div className={styles.quickStatItem}>
            <div className={`${styles.quickStatIconBox} bg-blue-50`}>
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className={styles.quickStatLabel}>Last Report Generated</p>
              <p className={styles.quickStatValue}>
                {reportsStats.lastReportDate}, {reportsStats.lastReportTime}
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
                {reportsStats.reportsThisMonth} Generated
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
                {reportsStats.mostGeneratedCategory}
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
                {reportsStats.totalExports} This Year
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Categories */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Report Categories</h2>
          <p className={styles.sectionSubtitle}>
            Browse and generate reports by category
          </p>
        </div>

        <div className={styles.categoriesGrid}>
          {reportCategories.map((category) => (
            <div key={category.id} className={styles.categoryCard}>
              <div className={styles.categoryHeader}>
                <div className={styles.categoryHeaderTop}>
                  <div
                    className={`${styles.categoryIconBox} ${category.iconBgColor}`}
                  >
                    {getIconForCategory(category.id)}
                  </div>
                  <Badge
                    className={cn(
                      styles.categoryBadge,
                      category.iconBgColor,
                      category.iconColor,
                    )}
                  >
                    {category.reportCount}{" "}
                    {category.reportCount === 1 ? "report" : "reports"}
                  </Badge>
                </div>
                <h3 className={styles.categoryTitle}>{category.title}</h3>
                <p className={styles.categoryDescription}>
                  {category.description}
                </p>
              </div>
              <div className={styles.categoryFooter}>
                <button
                  onClick={() => handleViewCategory(category.id)}
                  className={`${styles.outlineBtn} ${styles.categoryBtn}`}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Reports
                  <ArrowRight className="w-4 h-4 ml-auto" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access Reports */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Quick Access Reports</h2>
          <p className={styles.sectionSubtitle}>
            Frequently used and recently generated reports
          </p>
        </div>

        <div className={styles.quickReportsGrid}>
          {quickReports.map((report) => (
            <div key={report.id} className={styles.quickReportCard}>
              <div className={styles.quickReportHeader}>
                <div
                  className={`${styles.quickReportIconBox} ${report.iconBgColor}`}
                >
                  {getIconForQuickReport(report.category)}
                </div>
                <Badge
                  className={cn(
                    styles.quickReportBadge,
                    report.badge.bgColor,
                    report.badge.color,
                  )}
                >
                  {report.badge.text}
                </Badge>
              </div>
              <h4 className={styles.quickReportTitle}>{report.title}</h4>
              <p className={styles.quickReportDescription}>
                {report.description}
              </p>
              <div className={styles.quickReportActions}>
                <button
                  onClick={() => handleViewQuickReport(report.id)}
                  className={styles.viewBtn}
                >
                  <Eye className="w-3.5 h-3.5" />
                  View
                </button>
                <button
                  onClick={() => handleDownloadQuickReport(report.id)}
                  className={styles.downloadBtn}
                  disabled={isGenerating}
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Types Info */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Available Report Types</h2>
          <p className={styles.sectionSubtitle}>
            All reports can be exported in multiple formats
          </p>
        </div>

        <div className={styles.reportTypesGrid}>
          {reportTypes.map((type) => (
            <div key={type.id} className={styles.reportTypeCard}>
              <div
                className={`${styles.reportTypeIconBox} ${type.badgeBgColor}`}
              >
                {getIconForReportType(type.id)}
              </div>
              <div className={styles.reportTypeContent}>
                <h4 className={styles.reportTypeTitle}>{type.title}</h4>
                <p className={styles.reportTypeDescription}>
                  {type.description}
                </p>
                <Badge
                  className={cn(
                    styles.reportTypeBadge,
                    type.badgeBgColor,
                    type.badgeColor,
                  )}
                >
                  {type.badge}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
