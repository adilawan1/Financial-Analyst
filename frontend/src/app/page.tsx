"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Activity,
  FileText,
  Zap,
  Shield,
  BarChart3,
} from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { FileUploadZone } from "@/components/FileUploadZone";
import { ChatWindow } from "@/components/ChatWindow";
import { FinancialCharts } from "@/components/FinancialCharts";

// ── Stat badge ────────────────────────────────────────────────────────────────
function StatBadge({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bento-card px-4 py-3 flex items-center gap-3">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}35` }}
      >
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div>
        <p className="text-[10px] text-[#64748b] uppercase tracking-wider font-medium">
          {label}
        </p>
        <p className="text-sm font-bold text-[#f1f5f9]">{value}</p>
      </div>
    </div>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────────
function StatusPill({
  stage,
  label,
}: {
  stage: string;
  label: string;
}) {
  const isActive = stage !== "idle" && stage !== "error";
  const isError = stage === "error";

  return (
    <div className="bento-card px-4 py-3">
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-2 h-2 rounded-full"
          style={{
            background: isError
              ? "#ef4444"
              : isActive
              ? "#10b981"
              : "#374151",
            boxShadow: isActive ? "0 0 8px #10b981" : "none",
          }}
        />
        <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">
          System Status
        </span>
      </div>
      <p
        className="text-sm font-medium"
        style={{
          color: isError ? "#ef4444" : isActive ? "#10b981" : "#475569",
        }}
      >
        {isActive ? label : isError ? "Error – see chat" : "Ready"}
      </p>
      {isActive && (
        <div className="mt-2 h-1 bg-[#1e2233] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #6366f1, #06b6d4)" }}
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const {
    messages,
    attachedFiles,
    stage,
    stageLabel,
    isLoading,
    chartData,
    sendMessage,
    addFiles,
    removeFile,
    clearFiles,
    exportPdf,
    resetSession,
  } = useChat();

  const uploadRef = useRef<HTMLDivElement>(null);

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col"
      style={{
        background: "var(--bg-base)",
        backgroundImage:
          "radial-gradient(rgba(99,102,241,0.06) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* ── Header ── */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-[#1e2233] bg-[rgba(8,11,20,0.8)] backdrop-blur-md z-10"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            }}
          >
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#f1f5f9] tracking-tight">
              Financial Analyst AI
            </h1>
            <p className="text-[10px] text-[#475569]">
              Institutional-grade analysis · Executive PDF reports
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-[#10b981] bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.2)] px-3 py-1.5 rounded-full">
            <Zap className="w-3 h-3" />
            Groq · llama-3.3-70b
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#94a3b8] bg-[#161927] border border-[#1e2233] px-3 py-1.5 rounded-full">
            <Shield className="w-3 h-3 text-[#6366f1]" />
            Rate-limit protected
          </div>
        </div>
      </motion.header>

      {/* ── Bento Grid ── */}
      <div
        className="flex-1 overflow-hidden grid gap-3 p-4"
        style={{
          gridTemplateColumns: "minmax(0, 260px) 1fr minmax(0, 272px)",
          gridTemplateRows: "auto 1fr",
        }}
      >
        {/* ── Col 1 Row 1: Stats ── */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          className="grid grid-cols-1 gap-3 min-w-0"
        >
          <StatBadge
            icon={FileText}
            label="Files loaded"
            value={`${attachedFiles.length} file${attachedFiles.length !== 1 ? "s" : ""}`}
            color="#6366f1"
          />
          <StatBadge
            icon={Activity}
            label="Queries sent"
            value={String(messages.filter((m) => m.role === "user").length)}
            color="#06b6d4"
          />
          <StatBadge
            icon={BarChart3}
            label="Reports generated"
            value={String(messages.filter((m) => m.pdfId).length)}
            color="#10b981"
          />
          <StatusPill stage={stage} label={stageLabel} />
        </motion.div>

        {/* ── Col 1 Row 2: Upload zone ── */}
        <motion.div
          ref={uploadRef}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
          className="bento-card p-4 overflow-y-auto min-w-0"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.2)] flex items-center justify-center">
              <FileText className="w-3.5 h-3.5 text-[#6366f1]" />
            </div>
            <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">
              Data Sources
            </span>
            {attachedFiles.length > 0 && (
              <button
                onClick={clearFiles}
                className="ml-auto text-[10px] text-[#ef4444] hover:text-[#fca5a5] transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
          <FileUploadZone
            files={attachedFiles}
            onAdd={addFiles}
            onRemove={removeFile}
            disabled={isLoading}
          />
        </motion.div>

        {/* ── Col 2 (span both rows): Chat ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.4 }}
          className="bento-card row-span-2 flex flex-col overflow-hidden"
        >
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            stageLabel={stageLabel}
            attachedFiles={attachedFiles}
            onSend={sendMessage}
            onExportPdf={exportPdf}
            onReset={resetSession}
            onOpenUpload={scrollToUpload}
          />
        </motion.div>

        {/* ── Col 3 (span both rows): Charts ── */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="row-span-2 flex flex-col gap-4 overflow-hidden min-w-0"
        >
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-6 h-6 rounded-lg bg-[rgba(6,182,212,0.12)] border border-[rgba(6,182,212,0.2)] flex items-center justify-center">
              <BarChart3 className="w-3.5 h-3.5 text-[#06b6d4]" />
            </div>
            <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">
              Live Visualizer
            </span>
            {chartData && (
              <span className="ml-auto text-[9px] text-[#10b981] bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.2)] px-2 py-0.5 rounded-full">
                live
              </span>
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <FinancialCharts data={chartData} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
