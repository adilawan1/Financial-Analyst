"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Paperclip, RotateCcw, Bot, Sparkles } from "lucide-react";
import { ChatBubble } from "./ChatBubble";
import type { AttachedFile, Message } from "@/types";

interface Props {
  messages: Message[];
  isLoading: boolean;
  stageLabel: string;
  attachedFiles: AttachedFile[];
  onSend: (text: string) => void;
  onExportPdf: (text: string) => Promise<void>;
  onReset: () => void;
  onOpenUpload: () => void;
}

export function ChatWindow({
  messages,
  isLoading,
  stageLabel,
  attachedFiles,
  onSend,
  onExportPdf,
  onReset,
  onOpenUpload,
}: Props) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed && attachedFiles.length === 0) return;
    onSend(trimmed);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  };

  const canSend = !isLoading && (!!input.trim() || attachedFiles.length > 0);

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e2233] flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.25)] flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#6366f1]" />
          </div>
          <div>
            <span className="text-sm font-semibold text-[#f1f5f9] block leading-tight">
              Analysis Chat
            </span>
            <span className="text-[10px] text-[#475569]">
              {messages.filter((m) => m.role === "user").length} queries sent
            </span>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-[#64748b] hover:text-[#94a3b8] transition-colors px-3 py-2 rounded-lg hover:bg-[#161927] border border-transparent hover:border-[#1e2233]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New session
        </motion.button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 min-w-0">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-5 py-12">
            <div className="w-16 h-16 rounded-2xl bg-[rgba(99,102,241,0.1)] border border-[rgba(99,102,241,0.2)] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[#6366f1]" />
            </div>
            <div className="text-center max-w-sm">
              <p className="text-base font-semibold text-[#f1f5f9]">
                Financial Analyst AI
              </p>
              <p className="text-sm text-[#64748b] mt-2 leading-relaxed">
                Upload one or more Excel workbooks and ask for financial
                analysis, ratio breakdowns, trend reports, or an executive PDF
                report.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-sm">
              {[
                "Analyse revenue trends",
                "Calculate key financial ratios",
                "Generate executive PDF report",
                "Identify risks and opportunities",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => onSend(s)}
                  className="text-xs px-3.5 py-2 rounded-full border border-[#1e2233] text-[#94a3b8] hover:border-[#6366f1] hover:text-[#a5b4fc] hover:bg-[rgba(99,102,241,0.06)] transition-all bg-[#0d1120]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} onExportPdf={onExportPdf} />
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#0d1120] border border-[#2d3356] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#6366f1]" />
              </div>
              <div className="bg-[#0d1120] border border-[#1e2233] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-3">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-[#6366f1]"
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs text-[#6366f1] font-medium">
                  {stageLabel}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="px-5 pb-5 pt-3 border-t border-[#1e2233] flex-shrink-0">
        {/* Attached file chips */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {attachedFiles.map((af, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.22)] text-[#a5b4fc]"
              >
                📎 {af.previewName}
              </span>
            ))}
          </div>
        )}

        {/* Input box */}
        <div className="flex items-end gap-3 bg-[#161927] border border-[#1e2233] rounded-2xl px-4 py-3 glow-ring transition-colors">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onOpenUpload}
            className="flex-shrink-0 mb-0.5 text-[#64748b] hover:text-[#6366f1] transition-colors"
            title="Attach Excel files"
          >
            <Paperclip className="w-5 h-5" />
          </motion.button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={autoResize}
            onKeyDown={handleKey}
            disabled={isLoading}
            placeholder="Ask about your financial data… (Shift+Enter for new line)"
            rows={1}
            className="flex-1 min-w-0 bg-transparent text-sm text-[#f1f5f9] placeholder-[#475569] resize-none focus:outline-none leading-relaxed"
            style={{ minHeight: 28, maxHeight: 140 }}
          />

          <motion.button
            whileHover={{ scale: canSend ? 1.08 : 1 }}
            whileTap={{ scale: canSend ? 0.92 : 1 }}
            onClick={handleSend}
            disabled={!canSend}
            className="flex-shrink-0 mb-0.5 w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{
              background: canSend
                ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                : "rgba(99,102,241,0.1)",
              color: canSend ? "white" : "#475569",
              boxShadow: canSend
                ? "0 2px 12px rgba(99,102,241,0.35)"
                : "none",
            }}
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>

        <p className="text-[10px] text-[#374151] mt-2 text-center">
          Groq free tier · max 2 AI calls per session · rate-limit protected
        </p>
      </div>
    </div>
  );
}
