"use client";

/**
 * /dashboard/bands/[id]/edit — full-page edit form for a band.
 * Reuses BandFormModal so the validation rules stay consistent.
 */

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { BandsService } from "@/services/bands.service";
import BandFormModal from "@/components/dashboard/bands/BandFormModal";
import { useState } from "react";

export default function EditBandPage() {
  const params = useParams();
  const router = useRouter();
  const bandId = params.id as string;
  const [open, setOpen] = useState(true);

  const detail = useQuery({
    queryKey: ["bands", "detail", bandId],
    queryFn: () => BandsService.getBandById(bandId),
    enabled: !!bandId,
  });

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/bands/${bandId}`}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#EDF1F7] hover:bg-[#F7F9FC]"
          aria-label="Back to band"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45]">Edit Band</h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Update the band details below
          </p>
        </div>
      </div>

      {detail.isLoading ? (
        <div className="text-center py-12 text-[#8F9BB3]">Loading band…</div>
      ) : detail.isError ? (
        <div className="text-center py-12 text-red-600">
          Failed to load band.{" "}
          <button
            onClick={() => router.push("/dashboard/bands")}
            className="text-primary underline"
          >
            Back to list
          </button>
        </div>
      ) : (
        <BandFormModal
          isOpen={open}
          onClose={() => {
            setOpen(false);
            router.push(`/dashboard/bands/${bandId}`);
          }}
          band={detail.data ?? null}
        />
      )}
    </div>
  );
}
