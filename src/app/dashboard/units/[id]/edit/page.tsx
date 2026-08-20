"use client";

/**
 * /dashboard/units/[id]/edit — full-page edit form for a unit.
 */

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { UnitsService } from "@/services/units.service";
import UnitFormModal from "@/components/dashboard/units/UnitFormModal";
import { useState } from "react";

export default function EditUnitPage() {
  const params = useParams();
  const router = useRouter();
  const unitId = params.id as string;
  const [open, setOpen] = useState(true);

  const detail = useQuery({
    queryKey: ["units", "detail", unitId],
    queryFn: () => UnitsService.getUnitById(unitId),
    enabled: !!unitId,
  });

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/units/${unitId}`}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#EDF1F7] hover:bg-[#F7F9FC]"
          aria-label="Back to unit"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45]">Edit Unit</h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Update the unit details below
          </p>
        </div>
      </div>

      {detail.isLoading ? (
        <div className="text-center py-12 text-[#8F9BB3]">Loading unit…</div>
      ) : detail.isError ? (
        <div className="text-center py-12 text-red-600">
          Failed to load unit.{" "}
          <button
            onClick={() => router.push("/dashboard/units")}
            className="text-primary underline"
          >
            Back to list
          </button>
        </div>
      ) : (
        <UnitFormModal
          isOpen={open}
          onClose={() => {
            setOpen(false);
            router.push(`/dashboard/units/${unitId}`);
          }}
          unit={detail.data ?? null}
        />
      )}
    </div>
  );
}
