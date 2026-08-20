"use client";

/**
 * MemberProfilePage
 *
 * Renders a single member's profile with:
 * - Back button that always returns to /dashboard/members (never relies
 *   on browser history so a deep-link still works).
 * - Edit Profile button.
 * - "..." dropdown beside Edit offering delete (with confirmation modal)
 *   and suspend (placeholder for now).
 *
 * Sections are rendered conditionally based on what the backend
 * returns — band, units, academics.
 */

import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Cake,
  User,
  Activity,
  AlertTriangle,
  CheckCircle,
  Edit,
  MoreVertical,
  GraduationCap,
  Loader2,
  Music,
  Users,
  Trash2,
  UserX,
} from "lucide-react";
import { useMemberDetail } from "@/hooks/useMemberDetails";
import { useDeleteMember } from "@/hooks/useMembers";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { ApiMember } from "@/types/member-api.types";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const calculateAge = (dob?: string): number | null => {
  if (!dob) return null;
  const birthDate = new Date(dob);
  if (isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

export default function MemberProfilePage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;
  const { data: member, isLoading, error } = useMemberDetail(memberId);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const { mutateAsync: deleteMember, isPending: isDeleting } =
    useDeleteMember();

  /**
   * Click-outside handler for the MoreVertical dropdown.
   */
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        e.target instanceof Node &&
        !menuRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-primary">
        <Loader2 className="animate-spin w-8 h-8" />
        <p>Loading member profile...</p>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Member not found or error loading.
        </p>
        <Button onClick={() => router.push("/dashboard/members")}>
          Back to Members
        </Button>
      </div>
    );
  }

  const m = member as ApiMember;
  const age = calculateAge(m.dob);
  const fullName = [m.firstName, m.middleName, m.surname]
    .filter(Boolean)
    .join(" ");
  const gender = (m.gender || "").toLowerCase() === "female" ? "Female" : "Male";

  const statuses: string[] = [];
  if (m.suspensionStatus === "active") statuses.push("Active");
  if (m.suspensionStatus === "suspended") statuses.push("Suspended");
  if (m.suspensionStatus === "overgrown") statuses.push("Overgrown Band");
  if (m.baptismStatus === "baptized") statuses.push("Baptized");
  if (m.enrollPreYouth) statuses.push("Pre Youth");
  if (m.enrollETS) statuses.push("ETS");
  if (m.enrollBaptismal) statuses.push("Baptismal Class");

  const alerts: string[] = [];
  if (m.enrollPreYouth && age !== null && age > 30) {
    alerts.push("Over-Age for Pre Youth");
  }

  const hasBand = !!m.band?.id;
  const units = m.units ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/members")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Members
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">
                {fullName || "—"}
              </h1>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {m.memberCode ?? m.id}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">
              Member since {formatDate(m.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-[#EDF1F7] gap-2"
            onClick={() => router.push(`/dashboard/members/${memberId}/edit`)}
          >
            <Edit className="w-4 h-4" /> Edit Profile
          </Button>
          <div ref={menuRef} className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open more actions"
              aria-expanded={menuOpen}
            >
              <MoreVertical className="w-5 h-5" />
            </Button>
            {menuOpen && (
              <div className="absolute right-0 top-[calc(100%+6px)] w-48 bg-white rounded-lg border border-[#EDF1F7] shadow-lg z-30 overflow-hidden">
                <button
                  className="w-full text-left px-3 py-2 text-sm hover:bg-[#F7F9FC] inline-flex items-center gap-2"
                  onClick={() => {
                    setMenuOpen(false);
                    // suspend endpoint is not yet documented on the backend
                    // so just nudge the user visually until it is.
                  }}
                >
                  <UserX className="w-4 h-4 text-[#8F9BB3]" /> Suspend
                </button>
                <Link
                  href={`/dashboard/members/${memberId}/edit`}
                  className="block px-3 py-2 text-sm hover:bg-[#F7F9FC]"
                >
                  Edit Details
                </Link>
                <button
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-[#EDF1F7] inline-flex items-center gap-2"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 className="w-4 h-4" /> Delete member
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#EDF1F7]">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-[#222B45]">Bio Summary</h3>
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white text-3xl font-semibold">
                    {(m.firstName?.[0] ?? "") + (m.surname?.[0] ?? "")}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <Mail className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#8F9BB3]">Email</p>
                    <p>{m.email || "N/A"}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#8F9BB3]">Phone</p>
                    <p>{m.phone || "N/A"}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#8F9BB3]">Address</p>
                    <p>
                      {[m.addressLine, m.city, m.residentialState]
                        .filter(Boolean)
                        .join(", ") || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Cake className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div>
                    <p className="text-xs text-[#8F9BB3]">Date of Birth</p>
                    <p>
                      {formatDate(m.dob)}
                      {age !== null ? ` (${age} years)` : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-[#EDF1F7] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Gender</span>
                  <span>{gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Marital Status</span>
                  <span>{m.maritalStatus || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">State of Origin</span>
                  <span>{m.stateOfOrigin || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Country</span>
                  <span>{m.country || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8F9BB3]">Occupation</span>
                  <span>{m.occupation || "N/A"}</span>
                </div>
                {m.placeOfWork && (
                  <div className="flex justify-between">
                    <span className="text-[#8F9BB3]">Place of Work</span>
                    <span>{m.placeOfWork}</span>
                  </div>
                )}
                {m.officeAddress && (
                  <div className="flex justify-between">
                    <span className="text-[#8F9BB3]">Office Address</span>
                    <span>{m.officeAddress}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#EDF1F7]">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-[#222B45]">
                  Status & Alerts
                </h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {statuses.length === 0 ? (
                  <span className="text-sm text-[#8F9BB3]">
                    No status recorded
                  </span>
                ) : (
                  statuses.map((s) => (
                    <Badge
                      key={s}
                      className="bg-green-50 text-green-700 border-green-200 gap-1"
                    >
                      <CheckCircle className="w-3 h-3" /> {s}
                    </Badge>
                  ))
                )}
              </div>
              {alerts.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Alerts</p>
                  <div className="flex flex-wrap gap-2">
                    {alerts.map((a) => (
                      <Badge
                        key={a}
                        className="bg-orange-50 text-orange-700 border-orange-200 gap-1"
                      >
                        <AlertTriangle className="w-3 h-3" /> {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[#8F9BB3]">Membership Path</span>
                <span className="font-medium">{m.membershipPath || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {hasBand && m.band && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <Music className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">
                    Band Membership
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <p className="font-semibold text-[#222B45]">{m.band.name}</p>
                <Badge className="mt-2 bg-green-50 text-green-700 border-green-200">
                  Active
                </Badge>
              </div>
            </div>
          )}

          {units.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">
                    Unit Memberships
                  </h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {units.map((unit) => (
                  <div
                    key={unit.id}
                    className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0"
                  >
                    <p className="font-semibold text-[#222B45]">{unit.name}</p>
                    <Badge className="mt-2 bg-green-50 text-green-700 border-green-200">
                      Active
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {m.academics && m.academics.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">
                    Academic Records
                  </h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {m.academics.map((edu, idx) => (
                  <div
                    key={idx}
                    className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0"
                  >
                    <p className="font-semibold">{edu.institution}</p>
                    <p className="text-sm">
                      {[edu.courseProgram, edu.qualification]
                        .filter(Boolean)
                        .join(" – ") || "—"}
                    </p>
                    <p className="text-xs text-[#8F9BB3]">
                      {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteMember(memberId);
          setConfirmDelete(false);
          router.push("/dashboard/members");
        }}
        isLoading={isDeleting}
        title={`Delete ${fullName || "this member"}?`}
        description="This action is permanent and can only be performed by a superadmin."
        confirmLabel="Delete Member"
      />
    </div>
  );
}
