"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { FileSpreadsheet, X, Upload, CheckCircle2 } from "lucide-react";
import type { AttachedFile } from "@/types";

interface Props {
  files: AttachedFile[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export function FileUploadZone({ files, onAdd, onRemove, disabled }: Props) {
  const onDrop = useCallback(
    (accepted: File[]) => onAdd(accepted),
    [onAdd]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.ms-excel.sheet.macroEnabled.12": [".xlsm"],
    },
    disabled,
    multiple: true,
  });

  const dropRootProps = getRootProps();

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Drop zone – native div carries react-dropzone props, motion.div handles animation */}
      <div
        {...dropRootProps}
        style={{ cursor: disabled ? "not-allowed" : "pointer" }}
      >
        <motion.div
          animate={{
            borderColor: isDragActive ? "#6366f1" : "#1e2233",
            backgroundColor: isDragActive
              ? "rgba(99,102,241,0.08)"
              : "rgba(13,17,32,0.5)",
            scale: isDragActive ? 1.015 : 1,
          }}
          transition={{ duration: 0.18 }}
          className="relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed min-h-[130px] px-4 py-6 select-none"
          style={{ borderColor: "#1e2233" }}
        >
          <input {...getInputProps()} />

          <motion.div
            animate={{ y: isDragActive ? -4 : 0, scale: isDragActive ? 1.1 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {isDragActive ? (
              <CheckCircle2 className="w-8 h-8 text-[#6366f1]" />
            ) : (
              <Upload className="w-8 h-8 text-[#94a3b8]" />
            )}
          </motion.div>

          <div className="text-center">
            <p className="text-sm font-medium text-[#f1f5f9]">
              {isDragActive ? "Drop Excel files here" : "Drag & drop Excel files"}
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              .xlsx, .xls, .xlsm — multiple files supported
            </p>
          </div>

          {isDragActive && (
            <motion.div
              className="absolute inset-0 rounded-xl pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ boxShadow: "inset 0 0 30px rgba(99,102,241,0.12)" }}
            />
          )}
        </motion.div>
      </div>

      {/* Attached file list */}
      <AnimatePresence initial={false}>
        {files.map((af, i) => (
          <motion.div
            key={af.previewName + i}
            initial={{ opacity: 0, x: -12, height: 0 }}
            animate={{ opacity: 1, x: 0, height: "auto" }}
            exit={{ opacity: 0, x: 12, height: 0 }}
            transition={{ duration: 0.22 }}
            className="flex items-center gap-3 bg-[#161927] border border-[#1e2233] rounded-xl px-4 py-3"
          >
            <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.2)] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-[#6366f1]" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#f1f5f9] truncate">
                {af.previewName}
              </p>
              <p className="text-xs text-[#64748b]">{af.sizeLabel}</p>
            </div>

            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onRemove(i)}
              className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[#64748b] hover:text-[#ef4444] hover:bg-[rgba(239,68,68,0.1)] transition-colors"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </motion.div>
        ))}
      </AnimatePresence>

      {files.length > 0 && (
        <p className="text-xs text-[#94a3b8] text-center">
          {files.length} file{files.length > 1 ? "s" : ""} ready · will be sent with next message
        </p>
      )}
    </div>
  );
}
