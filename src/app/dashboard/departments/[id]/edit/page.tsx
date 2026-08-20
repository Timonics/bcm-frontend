"use client";

/**
 * /dashboard/departments/[id]/edit — full-page edit form.
 */

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { DepartmentsService } from "@/services/departments.service";
import DepartmentFormModal from "@/components/dashboard/departments/DepartmentFormModal";
import { useState } from "react";

export default function EditDepartmentPage() {
  const params = useParams();
  const router = useRouter();
  const departmentId = params.id as string;
  const [open, setOpen] = useState(true);

  const detail = useQuery({
    queryKey: ["departments", "detail", departmentId],
    queryFn: () => DepartmentsService.getDepartmentById(departmentId),
    enabled: !!departmentId,
  });

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/departments/${departmentId}`}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#EDF1F7] hover:bg-[#F7F9FC]"
          aria-label="Back to department"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45]">
            Edit Department
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Update the department details below
          </p>
        </div>
      </div>

      {detail.isLoading ? (
        <div className="text-center py-12 text-[#8F9BB3]">
          Loading department…
        </div>
      ) : detail.isError ? (
        <div className="text-center py-12 text-red-600">
          Failed to load department.{" "}
          <button
            onClick={() => router.push("/dashboard/departments")}
            className="text-primary underline"
          >
            Back to list
          </button>
        </div>
      ) : (
        <DepartmentFormModal
          isOpen={open}
          onClose={() => {
            setOpen(false);
            router.push(`/dashboard/departments/${departmentId}`);
          }}
          department={detail.data ?? null}
        />
      )}
    </div>
  );
}
