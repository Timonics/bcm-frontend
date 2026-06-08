"use client";

/**
 * attendance/page.tsx — Attendance Management Page
 *
 * Displays attendance records for services and events.
 * Uses useAttendance hook for data management.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  ClipboardCheck,
  Plus,
  Calendar,
  Users,
  TrendingUp,
  TrendingDown,
  Filter,
  Search,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  CalendarDays,
  FileText,
  BarChart3,
  MapPin,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useAttendance } from "@/hooks/useAttendance";

import type { AttendanceRecord } from "@/types/attendance.types";
import styles from "@/styles/attendance.module.css";

export default function AttendanceManagementPage() {
  const router = useRouter();
  const {
    records,
    stats,
    isLoading,
    searchQuery,
    setSearchQuery,
    dateRange,
    setDateRange,
    eventTypeFilter,
    setEventTypeFilter,
    statusFilter,
    setStatusFilter,
    activeFilterCount,
    clearFilters,
    openMenuId,
    setOpenMenuId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedRecord,
    setSelectedRecord,
    createRecord,
    updateRecord,
    deleteRecord,
    exportRecords,
  } = useAttendance();

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const parts = dateString.split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      // Create date using UTC to avoid timezone offset
      const date = new Date(
        Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)),
      );
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC", // force UTC to keep the same date
      });
    }
    return "Invalid date";
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "Verified":
        return styles.statusVerified;
      case "Pending":
        return styles.statusPending;
      default:
        return styles.statusDraft;
    }
  };

  const handleViewRecord = (record: AttendanceRecord) => {
    router.push(`/dashboard/attendance/${record.id}`);
  };

  const handleEditRecord = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setIsEditModalOpen(true);
  };

  const handleDeleteRecord = (record: AttendanceRecord) => {
    if (
      confirm(
        `Are you sure you want to delete the attendance record for ${record.eventName}?`,
      )
    ) {
      deleteRecord(record.id);
    }
  };

  const handleExport = () => {
    exportRecords();
  };

  // if (isLoading && records.length === 0) {
  //   return <AttendanceSkeleton />;
  // }

  return (
    <div className={styles.pageWrapper}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.pageTitleBlock}>
          <div className={styles.pageTitleIcon}>
            <ClipboardCheck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className={styles.pageTitle}>Attendance Management</h1>
            <p className={styles.pageSubtitle}>
              Service and activity participation records
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className={styles.primaryBtn}
        >
          <Plus className="w-4 h-4" />
          Record Attendance
        </button>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        {/* Total Records */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#eff6ff" }}
            >
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className={styles.statLabel}>Total Attendance Records</p>
          <p className={styles.statValue}>{stats.totalRecords}</p>
          <p className={styles.statSubtext}>All recorded events</p>
        </div>

        {/* This Month */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#dcfce7" }}
            >
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className={styles.statLabel}>Attendance This Month</p>
          <p className={styles.statValue}>
            {stats.thisMonthAttendance.toLocaleString()}
          </p>
          <div className={styles.statTrend}>
            {stats.weekTrend >= 0 ? (
              <>
                <ArrowUpRight className="w-4 h-4 text-green-600" />
                <span className={styles.trendUp}>
                  +{Math.abs(stats.weekTrend).toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-4 h-4 text-red-600" />
                <span className={styles.trendDown}>
                  -{Math.abs(stats.weekTrend).toFixed(1)}%
                </span>
              </>
            )}
            <span className={styles.statSubtext}>vs last week</span>
          </div>
        </div>

        {/* Highest Attendance */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#f3e8ff" }}
            >
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className={styles.statLabel}>Highest Attendance Day</p>
          <p className={styles.statValue}>
            {stats.highestAttendance.count.toLocaleString()}
          </p>
          <p className={styles.statSubtext}>
            {stats.highestAttendance.eventName} •{" "}
            {stats.highestAttendance.date
              ? formatDate(stats.highestAttendance.date).split(",")[0]
              : "N/A"}
          </p>
        </div>

        {/* Average Attendance */}
        <div className={styles.statCard}>
          <div className={styles.statCardTop}>
            <div
              className={styles.statIconBox}
              style={{ background: "#fef3c7" }}
            >
              <UserCheck className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className={styles.statLabel}>Average Attendance</p>
          <p className={styles.statValue}>
            {stats.averageAttendance.toLocaleString()}
          </p>
          <p className={styles.statSubtext}>Per service/event</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className={styles.filterCard}>
        <div className={styles.filterRow}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by event name, type, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as typeof dateRange)}
            className={styles.filterSelect}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last Year</option>
          </select>

          <select
            value={eventTypeFilter}
            onChange={(e) =>
              setEventTypeFilter(e.target.value as typeof eventTypeFilter)
            }
            className={styles.filterSelect}
          >
            <option value="all">All Categories</option>
            <option value="Sunday Service">Sunday Service</option>
            <option value="Wednesday Service">Wednesday Service</option>
            <option value="Youth Meeting">Youth Meeting</option>
            <option value="Prayer Meeting">Prayer Meeting</option>
            <option value="Special Service">Special Service</option>
            <option value="Bible Study">Bible Study</option>
          </select>

          <div className={styles.filterBtnGroup}>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className={styles.outlineBtn}>
                Clear Filters
              </button>
            )}
            <button onClick={handleExport} className={styles.outlineBtn}>
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>
            <ClipboardCheck className="w-5 h-5 text-primary" />
            Attendance Records
          </h2>
          <Badge className={styles.recordBadge}>
            {records.length} {records.length === 1 ? "record" : "records"}
          </Badge>
        </div>

        <div className={styles.cardContent}>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead className={styles.tableHead}>
                <tr>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Event</th>
                  <th className={styles.th}>Location</th>
                  <th className={`${styles.th} ${styles.thCenter}`}>Total</th>
                  <th className={`${styles.th} ${styles.thCenter}`}>Adults</th>
                  <th className={`${styles.th} ${styles.thCenter}`}>Youth</th>
                  <th className={`${styles.th} ${styles.thCenter}`}>
                    Children
                  </th>
                  <th className={`${styles.th} ${styles.thCenter}`}>
                    First Timers
                  </th>
                  <th className={styles.th}>Status</th>
                  <th className={`${styles.th} ${styles.thRight}`}>Actions</th>
                </tr>
              </thead>
              <tbody className={styles.tableBody}>
                {isLoading ? (
                  <AttendanceSkeleton />
                ) : (
                  records.map((record) => (
                    <tr key={record.id} className={styles.tr}>
                      <td className={styles.td}>
                        <div className={styles.dateCell}>
                          <CalendarDays className={styles.dateIcon} />
                          <div>
                            <p className={styles.dateMain}>
                              {formatDate(record.date).split(",")[0]}
                            </p>
                            <p className={styles.dateSub}>
                              {formatDate(record.date)
                                .split(",")
                                .slice(1)
                                .join(",")}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={styles.td}>
                        <p className={styles.eventName}>{record.eventName}</p>
                        <p className={styles.eventType}>{record.eventType}</p>
                      </td>
                      <td className={styles.td}>
                        <div className={styles.locationCell}>
                          <MapPin className={styles.locationIcon} />
                          <span className={styles.locationText}>
                            {record.location}
                          </span>
                        </div>
                      </td>
                      <td className={`${styles.td} ${styles.tdCenter}`}>
                        <span className={styles.attendanceNumber}>
                          {record.totalAttendance.toLocaleString()}
                        </span>
                      </td>
                      <td className={`${styles.td} ${styles.tdCenter}`}>
                        <span className={styles.locationText}>
                          {record.adults}
                        </span>
                      </td>
                      <td className={`${styles.td} ${styles.tdCenter}`}>
                        <span className={styles.locationText}>
                          {record.youth}
                        </span>
                      </td>
                      <td className={`${styles.td} ${styles.tdCenter}`}>
                        <span className={styles.locationText}>
                          {record.children}
                        </span>
                      </td>
                      <td className={`${styles.td} ${styles.tdCenter}`}>
                        {record.firstTimers > 0 ? (
                          <span className={styles.firstTimerBadge}>
                            {record.firstTimers}
                          </span>
                        ) : (
                          <span className={styles.locationText}>0</span>
                        )}
                      </td>
                      <td className={styles.td}>
                        <span
                          className={`${styles.statusBadge} ${getStatusClass(record.status)}`}
                        >
                          {record.status === "Verified" && (
                            <CheckCircle className="w-3 h-3" />
                          )}
                          {record.status === "Pending" && (
                            <Clock className="w-3 h-3" />
                          )}
                          {record.status === "Draft" && (
                            <FileText className="w-3 h-3" />
                          )}
                          {record.status}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <div className={styles.actionButtons}>
                          <button
                            onClick={() => handleViewRecord(record)}
                            className={styles.actionBtn}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditRecord(record)}
                            className={styles.actionBtn}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <div className={styles.dropdownWrapper}>
                            <button
                              onClick={() =>
                                setOpenMenuId(
                                  openMenuId === record.id ? null : record.id,
                                )
                              }
                              className={styles.actionBtn}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {openMenuId === record.id && (
                              <>
                                <div
                                  className={styles.dropdownBackdrop}
                                  onClick={() => setOpenMenuId(null)}
                                />
                                <div className={styles.dropdownMenu}>
                                  <button
                                    onClick={() => {
                                      handleViewRecord(record);
                                      setOpenMenuId(null);
                                    }}
                                    className={styles.dropdownItem}
                                  >
                                    <Eye className="w-4 h-4" />
                                    View Details
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleEditRecord(record);
                                      setOpenMenuId(null);
                                    }}
                                    className={styles.dropdownItem}
                                  >
                                    <Edit className="w-4 h-4" />
                                    Edit Record
                                  </button>
                                  <button
                                    onClick={() => {
                                      alert(
                                        "Generate report for this attendance record",
                                      );
                                      setOpenMenuId(null);
                                    }}
                                    className={styles.dropdownItem}
                                  >
                                    <BarChart3 className="w-4 h-4" />
                                    Generate Report
                                  </button>
                                  <div className={styles.dropdownDivider} />
                                  <button
                                    onClick={() => {
                                      handleDeleteRecord(record);
                                      setOpenMenuId(null);
                                    }}
                                    className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Record
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {!isLoading && records.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <ClipboardCheck className="w-8 h-8" />
              </div>
              <h3 className={styles.emptyTitle}>No Attendance Records Found</h3>
              <p className={styles.emptyDesc}>
                {searchQuery || eventTypeFilter !== "all" || dateRange !== "all"
                  ? "Try adjusting your filters to see more records."
                  : "Start recording attendance for your services and events."}
              </p>
              {!searchQuery &&
                eventTypeFilter === "all" &&
                dateRange === "all" && (
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className={styles.primaryBtn}
                  >
                    <Plus className="w-4 h-4" />
                    Record First Attendance
                  </button>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateAttendanceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={createRecord}
      />

      <EditAttendanceModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={updateRecord}
        onDelete={deleteRecord}
        record={selectedRecord}
      />
    </div>
  );
}

// Import missing icons
import { CheckCircle, Clock } from "lucide-react";
import AttendanceSkeleton from "@/components/dashboard/attendance/AttendanceSkeleton";
import CreateAttendanceModal from "@/components/dashboard/attendance/CreateAttendanceModal";
import EditAttendanceModal from "@/components/dashboard/attendance/EditAttendanceModal";
