"use client";

import { useCallback, useRef, useState } from "react";
import type {
  AttachedFile,
  ChatResponse,
  ChartData,
  LoadingStage,
  Message,
  Role,
} from "@/types";

function uid() {
  return Math.random().toString(36).slice(2);
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const STAGE_LABELS: Record<LoadingStage, string> = {
  idle: "",
  uploading: "Uploading files…",
  processing: "Analysing Workbook Structure…",
  analyzing: "Running Financial Analysis…",
  generating_pdf: "Compiling Executive PDF…",
  error: "Something went wrong.",
};

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [stage, setStage] = useState<LoadingStage>("idle");
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const iterationRef = useRef(0);

  const stageLabel = STAGE_LABELS[stage];
  const isLoading = stage !== "idle" && stage !== "error";

  // ── File management ─────────────────────────────────────────────────────
  const addFiles = useCallback((incoming: File[]) => {
    const valid = incoming.filter((f) =>
      /\.(xlsx|xls|xlsm|xlsb)$/i.test(f.name)
    );
    setAttachedFiles((prev) => [
      ...prev,
      ...valid.map((f) => ({
        file: f,
        previewName: f.name,
        sizeLabel: humanSize(f.size),
      })),
    ]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearFiles = useCallback(() => setAttachedFiles([]), []);

  // ── Send message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() && attachedFiles.length === 0) return;

      const userMsg: Message = {
        id: uid(),
        role: "user",
        content: text,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // Build serialisable history (last 8 pairs)
      const history = messages.slice(-16).map((m) => ({
        role: m.role as Role,
        content: m.content,
      }));

      const formData = new FormData();
      formData.append("message", text);
      formData.append("chat_history", JSON.stringify(history));
      formData.append("iteration_count", String(iterationRef.current));

      const hasFiles = attachedFiles.length > 0;

      if (hasFiles) {
        setStage("uploading");
        attachedFiles.forEach(({ file }) => formData.append("files", file));
      }

      try {
        setStage(hasFiles ? "processing" : "analyzing");

        // Small delay so the status label is visible
        await new Promise((r) => setTimeout(r, 400));
        setStage("analyzing");

        const res = await fetch("/api/chat", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ detail: res.statusText }));
          throw new Error(err.detail ?? "Server error");
        }

        const data: ChatResponse = await res.json();

        if (data.chart_data?.series?.length) {
          setChartData(data.chart_data);
        }

        iterationRef.current += 1;

        const assistantMsg: Message = {
          id: uid(),
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
          pdfId: data.pdf_id ?? undefined,
          chartData: data.chart_data ?? undefined,
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setAttachedFiles([]);
        setStage("idle");
      } catch (err) {
        const errorMsg: Message = {
          id: uid(),
          role: "assistant",
          content: `**Error:** ${(err as Error).message}. Please check the server logs and try again.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMsg]);
        setStage("error");
        setTimeout(() => setStage("idle"), 3000);
      }
    },
    [attachedFiles, messages]
  );

  // ── Export PDF for an existing analysis ─────────────────────────────────
  const exportPdf = useCallback(async (analysisText: string, title?: string) => {
    setStage("generating_pdf");
    try {
      const fd = new FormData();
      fd.append("analysis_text", analysisText);
      fd.append("report_title", title ?? "Financial Analysis Report");
      const res = await fetch("/api/export-pdf", { method: "POST", body: fd });
      if (!res.ok) throw new Error("PDF export failed");
      const { pdf_id } = await res.json();
      window.open(`/api/download-pdf/${pdf_id}`, "_blank");
    } catch (err) {
      console.error(err);
    } finally {
      setStage("idle");
    }
  }, []);

  const resetSession = useCallback(() => {
    setMessages([]);
    setAttachedFiles([]);
    setChartData(null);
    setStage("idle");
    iterationRef.current = 0;
  }, []);

  return {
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
  };
}
