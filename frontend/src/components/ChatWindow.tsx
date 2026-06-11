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

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1e2233]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.25)] flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#6366f1]" />
          </div>
          <span className="text-sm font-semibold text-[#f1f5f9]">Analysis Chat</span>
          <span className="text-xs text-[#475569] ml-1">
            {messages.filter((m) => m.role === "user").length} queries
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-[#64748b] hover:text-[#94a3b8] transition-colors px-2 py-1.5 rounded-lg hover:bg-[#161927]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New session
        </motion.button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-4 py-12">
            <div className="w-14 h-14 rounded-2xl bg-[rgba(99,102,241,0.1)] border border-[rgba(99,102,241,0.2)] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-[#6366f1]" />
            </div>
            <div className="text-center max-w-xs">
              <p className="text-sm font-semibold text-[#f1f5f9]">
                Financial Analyst AI
              </p>
              <p className="text-xs text-[#64748b] mt-1.5 leading-relaxed">
                Upload one or more Excel workbooks and ask for financial analysis,
                ratio breakdowns, trend reports, or an executive PDF report.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                "Analyse revenue trends",
                "Calculate key financial ratios",
                "Generate executive PDF report",
                "Identify risks and opportunities",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => onSend(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-[#1e2233] text-[#94a3b8] hover:border-[#6366f1] hover:text-[#a5b4fc] transition-colors bg-[#0d1120]"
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
              <div className="w-8 h-8 rounded-full bg-[#0d1120] border border-[#2d3356] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#6366f1]" />
              </div>
              <div className="bg-[#0d1120] border border-[#1e2233] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-[#6366f1]"
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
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
      <div className="px-4 pb-4 pt-2 border-t border-[#1e2233]">
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachedFiles.map((af, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.2)] text-[#a5b4fc]"
              >
                📎 {af.previewName}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2 bg-[#161927] border border-[#1e2233] rounded-2xl px-4 py-3 glow-ring">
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
            className="flex-1 bg-transparent text-sm text-[#f1f5f9] placeholder-[#475569] resize-none focus:outline-none leading-relaxed"
            style={{ minHeight: 24, maxHeight: 140 }}
          />

          <motion.button
            whileHover={{ scale: isLoading ? 1 : 1.1 }}
            whileTap={{ scale: isLoading ? 1 : 0.9 }}
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && attachedFiles.length === 0)}
            className="flex-shrink-0 mb-0.5 w-8 h-8 rounded-xl flex items-center justify-center transition-all"
            style={{
              background:
                isLoading || (!input.trim() && attachedFiles.length === 0)
                  ? "rgba(99,102,241,0.1)"
                  : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color:
                isLoading || (!input.trim() && attachedFiles.length === 0)
                  ? "#475569"
                  : "white",
            }}
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
        <p className="text-[10px] text-[#374151] mt-1.5 text-center">
          Groq free tier · max 2 AI calls per session · rate-limit protected
        </p>
      </div>
    </div>
  );
}
