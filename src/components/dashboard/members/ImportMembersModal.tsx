"use client";

/**
 * ImportMembersModal.tsx
 *
 * Lets the user pick a CSV file and triggers POST /members/import with
 * a base64 payload. Shows a small instruction and, on success, the
 * imported row count from the backend.
 */

import { useRef, useState } from "react";
import { X, Upload, FileText, Loader2, CheckCircle2 } from "lucide-react";
import { useImportMembers } from "@/hooks/useMembers";

interface ImportMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ImportMembersModal({
  isOpen,
  onClose,
}: ImportMembersModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [resultMsg, setResultMsg] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { mutate: importMembers, isPending } = useImportMembers();

  const reset = () => {
    setFile(null);
    setResultMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setResultMsg("");
  };

  const handleImport = async () => {
    if (!file) return;
    setResultMsg("");
    try {
      const res = await new Promise<{
        success: number;
        failed: number;
        errors: string[];
      }>((resolve, reject) => {
        importMembers(file, {
          onSuccess: (r) => resolve(r),
          onError: (e) => reject(e),
        });
      });
      setResultMsg(
        `Imported ${res.success} member${res.success === 1 ? "" : "s"}` +
          (res.failed ? `, ${res.failed} failed` : "") +
          (res.errors?.length ? ` · ${res.errors[0]}` : ""),
      );
      // Close after a brief delay so the user sees the result.
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch {
      setResultMsg("Import failed. Check the file format and try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !isPending && handleClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#EDF1F7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Upload className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Import Members
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Upload a CSV file to add members in bulk
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isPending}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-sm text-[#8F9BB3]">
              Select a CSV with the standard member fields (firstName, surname,
              gender, dob, etc.). The backend returns a row-by-row result.
            </p>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              disabled={isPending}
              className="block w-full text-sm text-[#222B45] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-white hover:file:bg-primary/90 cursor-pointer"
            />
          </div>

          {file && (
            <div className="flex items-center gap-2 p-3 bg-[#F7F9FC] rounded-lg">
              <FileText className="w-4 h-4 text-[#8F9BB3]" />
              <span className="text-sm text-[#222B45] truncate">
                {file.name}
              </span>
              <span className="text-xs text-[#8F9BB3] flex-shrink-0">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          )}

          {resultMsg && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${
                resultMsg.startsWith("Imported")
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {resultMsg.startsWith("Imported") && (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              )}
              <span className="text-sm">{resultMsg}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={handleClose}
            disabled={isPending}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!file || isPending}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Importing…
              </>
            ) : (
              "Import"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
