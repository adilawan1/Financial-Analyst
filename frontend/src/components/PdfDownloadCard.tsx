"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  pdfId?: string;
  analysisText?: string;
  onExport?: (text: string) => Promise<void>;
}

type Status = "idle" | "downloading" | "done";

export function PdfDownloadCard({ pdfId, analysisText, onExport }: Props) {
  const [status, setStatus] = useState<Status>("idle");

  const handleDownload = async () => {
    if (status !== "idle") return;
    setStatus("downloading");
    try {
      window.open(`/api/download-pdf/${pdfId}`, "_blank");
      await new Promise((r) => setTimeout(r, 1200));
      setStatus("done");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("idle");
    }
  };

  const handleExport = async () => {
    if (!onExport || !analysisText || status !== "idle") return;
    setStatus("downloading");
    await onExport(analysisText);
    setStatus("done");
    setTimeout(() => setStatus("idle"), 3000);
  };

  const isDone = status === "done";
  const isLoading = status === "downloading";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mt-5"
    >
      {/* Section label */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-[#1e2233]" />
        <span className="text-[10px] text-[#475569] uppercase tracking-widest font-semibold px-1">
          Report
        </span>
        <div className="flex-1 h-px bg-[#1e2233]" />
      </div>

      {/* Card */}
      <div
        className="rounded-xl overflow-hidden transition-all duration-300"
        style={{
          background: isDone
            ? "linear-gradient(135deg, rgba(16,185,129,0.07), rgba(16,185,129,0.03))"
            : "linear-gradient(135deg, rgba(99,102,241,0.09), rgba(139,92,246,0.05))",
          border: isDone
            ? "1px solid rgba(16,185,129,0.22)"
            : "1px solid rgba(99,102,241,0.2)",
          boxShadow: isDone
            ? "0 2px 16px rgba(16,185,129,0.07), inset 0 1px 0 rgba(16,185,129,0.08)"
            : "0 2px 16px rgba(99,102,241,0.07), inset 0 1px 0 rgba(99,102,241,0.06)",
        }}
      >
        {/* Info row */}
        <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
          <div
            className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
            style={{
              background: isDone
                ? "rgba(16,185,129,0.15)"
                : "rgba(99,102,241,0.15)",
              border: isDone
                ? "1px solid rgba(16,185,129,0.3)"
                : "1px solid rgba(99,102,241,0.3)",
            }}
          >
            <FileText
              className="w-5 h-5"
              style={{ color: isDone ? "#10b981" : "#6366f1" }}
            />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#f1f5f9] leading-snug">
              Executive Analysis Report
            </p>
            <p className="text-xs text-[#64748b] mt-0.5">
              {isDone ? "Download complete" : "PDF · Ready to download"}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px"
          style={{
            background: isDone
              ? "rgba(16,185,129,0.15)"
              : "rgba(99,102,241,0.12)",
          }}
        />

        {/* Action button — full width */}
        <motion.button
          whileHover={!isLoading ? { opacity: 0.82 } : {}}
          whileTap={!isLoading ? { scale: 0.99 } : {}}
          onClick={pdfId ? handleDownload : handleExport}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold transition-colors"
          style={{
            color: isDone ? "#10b981" : "#a5b4fc",
            cursor: isLoading ? "default" : "pointer",
            background: "transparent",
          }}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#6366f1]" />
          ) : isDone ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>
            {isLoading
              ? "Preparing PDF…"
              : isDone
              ? "Downloaded successfully"
              : "Download Report"}
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
