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

  const icon =
    status === "downloading" ? (
      <Loader2 className="w-5 h-5 animate-spin text-[#6366f1]" />
    ) : status === "done" ? (
      <CheckCircle2 className="w-5 h-5 text-[#10b981]" />
    ) : (
      <Download className="w-5 h-5 text-[#f1f5f9]" />
    );

  const label =
    status === "downloading"
      ? "Preparing PDF…"
      : status === "done"
      ? "Downloaded!"
      : "Download Report";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-3 flex items-center gap-3 bg-[#0d1120] border border-[#2d3356] rounded-xl px-4 py-3"
      style={{
        boxShadow:
          status === "done"
            ? "0 0 0 1px rgba(16,185,129,0.3), 0 0 16px rgba(16,185,129,0.1)"
            : "0 0 0 1px rgba(99,102,241,0.2), 0 0 16px rgba(99,102,241,0.07)",
      }}
    >
      {/* File icon */}
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.2)] flex items-center justify-center">
        <FileText className="w-5 h-5 text-[#6366f1]" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#f1f5f9]">
          Executive Analysis Report
        </p>
        <p className="text-xs text-[#64748b]">PDF · Ready to download</p>
      </div>

      {/* Download button */}
      <motion.button
        whileHover={{ scale: status === "idle" ? 1.04 : 1 }}
        whileTap={{ scale: status === "idle" ? 0.96 : 1 }}
        onClick={pdfId ? handleDownload : handleExport}
        disabled={status === "downloading"}
        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
        style={{
          background:
            status === "done"
              ? "rgba(16,185,129,0.15)"
              : "rgba(99,102,241,0.18)",
          border:
            status === "done"
              ? "1px solid rgba(16,185,129,0.35)"
              : "1px solid rgba(99,102,241,0.35)",
          color: status === "done" ? "#10b981" : "#a5b4fc",
          cursor: status === "downloading" ? "default" : "pointer",
        }}
      >
        {icon}
        <span>{label}</span>
      </motion.button>
    </motion.div>
  );
}
