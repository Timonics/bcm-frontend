"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ClipboardCheck,
  Loader2,
  Calendar,
  Users,
  MapPin,
  FileText,
  CheckCircle,
  Hash,
} from "lucide-react";
import {
  useAttendanceSession,
  useAttendance,
} from "@/hooks/useAttendance";
import type { QuickCountPayload } from "@/types/attendance.types";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function AttendanceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const { data: session, isLoading, error } = useAttendanceSession(sessionId);
  const { closeSession, isClosing, submitQuickCount, isSubmittingQuickCount } =
    useAttendance();

  const [quickCount, setQuickCount] = useState<QuickCountPayload>({
    maleCount: 0,
    femaleCount: 0,
    totalCount: 0,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading session...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Session not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/attendance")}>
          Back to Attendance
        </Button>
      </div>
    );
  }

  const isClosed = session.status === "closed";
  const recordedBy =
    typeof session.createdBy === "string"
      ? session.createdBy
      : session.createdBy?.name || "Unknown";

  const handleClose = async () => {
    if (!confirm("Close this session? It cannot be reopened.")) return;
    await closeSession(sessionId);
    router.push("/dashboard/attendance");
  };

  const handleQuickCount = async () => {
    const total = quickCount.maleCount + quickCount.femaleCount;
    await submitQuickCount({
      sessionId,
      payload: {
        maleCount: quickCount.maleCount,
        femaleCount: quickCount.femaleCount,
        totalCount: total,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {session.title}
              </h1>
              <Badge
                variant="outline"
                className={
                  isClosed
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-orange-50 text-orange-700 border-orange-200"
                }
              >
                {isClosed ? "Verified" : "Pending"}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              {session.sessionType} • {session.attendanceMode}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!isClosed && (
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isClosing}
              className="border-[#EDF1F7] gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {isClosing ? "Closing..." : "Close Session"}
            </Button>
          )}
        </div>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-[#222B45]">Session Details</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Date</p>
                <p>{formatDate(session.sessionDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Total Attendance</p>
                <p>{session.totalCount ?? 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Mode</p>
                <p>{session.attendanceMode}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Hash className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Marking Mode</p>
                <p>{session.markingMode || "Manual"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Description</p>
                <p>{session.description || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-[#8F9BB3]" />
              <div>
                <p className="text-xs text-[#8F9BB3]">Recorded by</p>
                <p>{recordedBy}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick count (only when open) */}
        {!isClosed && (
          <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-[#222B45]">Quick Count</h3>
            </div>
            <p className="text-xs text-[#8F9BB3]">
              Submit a quick head count. For per-member attendance, use the
              mark-attendance flow on the sessions list.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#8F9BB3] mb-1">
                  Male
                </label>
                <input
                  type="number"
                  min={0}
                  value={quickCount.maleCount}
                  onChange={(e) =>
                    setQuickCount((p) => ({
                      ...p,
                      maleCount: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-[#8F9BB3] mb-1">
                  Female
                </label>
                <input
                  type="number"
                  min={0}
                  value={quickCount.femaleCount}
                  onChange={(e) =>
                    setQuickCount((p) => ({
                      ...p,
                      femaleCount: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                />
              </div>
            </div>
            <div className="text-sm text-[#8F9BB3]">
              Total will be: {quickCount.maleCount + quickCount.femaleCount}
            </div>
            <Button
              onClick={handleQuickCount}
              disabled={isSubmittingQuickCount}
              className="w-full"
            >
              {isSubmittingQuickCount ? "Submitting..." : "Submit Quick Count"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
