"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, Cake, User, Activity,
  AlertTriangle, CheckCircle, Edit, MoreVertical, GraduationCap, Loader2,
  Music, Users,
} from "lucide-react";
import { useMemberDetail } from "@/hooks/useMemberDetails";

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
};

const calculateAge = (dob: string): number => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export default function MemberProfilePage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;
  const { data: member, isLoading, error } = useMemberDetail(memberId);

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
        <p className="text-muted-foreground mb-4">Member not found or error loading.</p>
        <Button onClick={() => router.push("/dashboard/members")}>Back to Members</Button>
      </div>
    );
  }

  const age = calculateAge(member.dob);
  const fullName = `${member.firstName} ${member.middleName ? member.middleName + " " : ""}${member.surname}`;
  const gender = member.gender === "male" ? "Male" : "Female";

  // Statuses (from flags)
  const statuses = [];
  if (member.baptismStatus === "baptized") statuses.push("Baptized");
  if (member.enrollPreYouth) statuses.push("Pre Youth");
  if (member.enrollETS) statuses.push("ETS");
  if (member.enrollBaptismal) statuses.push("Baptismal Class");

  // Alerts
  const alerts = [];
  if (member.enrollPreYouth && age > 30) alerts.push("Over-Age for Pre Youth");

  // Active band memberships
  const activeBands = member.bandMemberships?.filter((b: any) => b.isActive) || [];
  const activeUnits = member.unitMemberships?.filter((u: any) => u.isActive) || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#222B45]">{fullName}</h1>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {member.memberCode}
              </Badge>
            </div>
            <p className="text-[#8F9BB3] mt-1">Member since {formatDate(member.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-[#EDF1F7] gap-2">
            <Edit className="w-4 h-4" /> Edit Profile
          </Button>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Bio */}
        <div className="lg:col-span-1 space-y-6">
          {/* Bio Card */}
          <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#EDF1F7]">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-[#222B45]">Bio Summary</h3>
              </div>
            </div>
            <div className="p-6">
              {/* Avatar */}
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white text-3xl font-semibold">
                    {member.firstName.charAt(0)}{member.surname.charAt(0)}
                  </span>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Mail className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div><p className="text-xs text-[#8F9BB3]">Email</p><p>{member.email}</p></div>
                </div>
                <div className="flex gap-3">
                  <Phone className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div><p className="text-xs text-[#8F9BB3]">Phone</p><p>{member.phone}</p></div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div><p className="text-xs text-[#8F9BB3]">Address</p><p>{member.addressLine}, {member.city}, {member.residentialState}</p></div>
                </div>
                <div className="flex gap-3">
                  <Cake className="w-4 h-4 text-[#8F9BB3] mt-0.5" />
                  <div><p className="text-xs text-[#8F9BB3]">Date of Birth</p><p>{formatDate(member.dob)} ({age} years)</p></div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="mt-6 pt-6 border-t border-[#EDF1F7] space-y-2">
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Gender</span><span>{gender}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Marital Status</span><span>{member.maritalStatus}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">State of Origin</span><span>{member.stateOfOrigin}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Country</span><span>{member.country}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Occupation</span><span>{member.occupation}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Place of Work</span><span>{member.placeOfWork || "N/A"}</span></div>
                <div className="flex justify-between"><span className="text-[#8F9BB3]">Office Address</span><span>{member.officeAddress || "N/A"}</span></div>
              </div>
            </div>
          </div>

          {/* Status Card */}
          <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#EDF1F7]">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-[#222B45]">Status & Alerts</h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {statuses.map(s => (
                  <Badge key={s} className="bg-green-50 text-green-700 border-green-200 gap-1">
                    <CheckCircle className="w-3 h-3" /> {s}
                  </Badge>
                ))}
              </div>
              {alerts.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Alerts</p>
                  <div className="flex flex-wrap gap-2">
                    {alerts.map(a => (
                      <Badge key={a} className="bg-orange-50 text-orange-700 border-orange-200 gap-1">
                        <AlertTriangle className="w-3 h-3" /> {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[#8F9BB3]">Membership Path</span>
                <span className="font-medium">{member.membershipPath}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Band Memberships */}
          {activeBands.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <Music className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">Band Memberships</h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {activeBands.map((membership: any) => (
                  <div key={membership.id} className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0">
                    <p className="font-semibold text-[#222B45]">{membership.band.name}</p>
                    <p className="text-sm text-[#8F9BB3]">Since {formatDate(membership.startDate)}</p>
                    {membership.band.description && <p className="text-sm mt-1">{membership.band.description}</p>}
                    <Badge className="mt-2 bg-green-50 text-green-700 border-green-200">Active</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unit Memberships */}
          {activeUnits.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">Unit Memberships</h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {activeUnits.map((membership: any) => (
                  <div key={membership.id} className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0">
                    <p className="font-semibold text-[#222B45]">{membership.unit.name}</p>
                    <p className="text-sm text-[#8F9BB3]">Since {formatDate(membership.startDate)}</p>
                    {membership.unit.description && <p className="text-sm mt-1">{membership.unit.description}</p>}
                    <Badge className="mt-2 bg-green-50 text-green-700 border-green-200">Active</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Academics */}
          {member.academics && member.academics.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">Academic Records</h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {member.academics.map((edu: any, idx: number) => (
                  <div key={idx} className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0">
                    <p className="font-semibold">{edu.institution}</p>
                    <p className="text-sm">{edu.courseProgram} – {edu.qualification}</p>
                    <p className="text-xs text-[#8F9BB3]">{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Class Enrollments (if any) */}
          {member.classEnrollments && member.classEnrollments.length > 0 && (
            <div className="bg-white rounded-xl border border-[#EDF1F7] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#EDF1F7]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-[#222B45]">Class Enrollments</h3>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {member.classEnrollments.map((cls: any) => (
                  <div key={cls.id} className="border-b border-[#EDF1F7] last:border-0 pb-4 last:pb-0">
                    <p className="font-semibold">{cls.classBatch?.name || "Unknown Class"}</p>
                    <p className="text-sm text-[#8F9BB3]">Enrolled: {formatDate(cls.startDate)}</p>
                    {cls.endDate && <p className="text-sm text-[#8F9BB3]">Ended: {formatDate(cls.endDate)}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}