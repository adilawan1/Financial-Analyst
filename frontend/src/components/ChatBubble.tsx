"use client";

import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Bot, User } from "lucide-react";
import { PdfDownloadCard } from "./PdfDownloadCard";
import type { Message } from "@/types";

interface Props {
  message: Message;
  onExportPdf?: (text: string) => Promise<void>;
}

export function ChatBubble({ message, onExportPdf }: Props) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1"
        style={{
          background: isUser
            ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
            : "linear-gradient(135deg, #0d1120, #1e2233)",
          border: isUser ? "none" : "1px solid #2d3356",
        }}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-[#6366f1]" />
        )}
      </div>

      {/* Bubble */}
      <div
        className="min-w-0 max-w-[88%] rounded-2xl px-4 py-3.5"
        style={{
          background: isUser
            ? "linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.12))"
            : "#0d1120",
          border: isUser
            ? "1px solid rgba(99,102,241,0.25)"
            : "1px solid #1e2233",
          borderTopRightRadius: isUser ? 4 : undefined,
          borderTopLeftRadius: isUser ? undefined : 4,
        }}
      >
        {isUser ? (
          <p className="text-sm text-[#f1f5f9] leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        ) : (
          <div className="prose-dark">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className ?? "");
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      customStyle={{
                        background: "#080b14",
                        border: "1px solid #1e2233",
                        borderRadius: 8,
                        fontSize: "0.82rem",
                        margin: "8px 0",
                      }}
                      {...props}
                    >
                      {String(children).replace(/\n$/, "")}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* PDF card — shown whenever there's a server-generated PDF OR
            the message is long enough to be a substantive analysis */}
        {!isUser && (message.pdfId || message.content.length > 300) && (
          <PdfDownloadCard
            pdfId={message.pdfId}
            analysisText={message.content}
            onExport={onExportPdf}
          />
        )}

        {/* Timestamp */}
        <p className="text-[10px] mt-2 text-[#475569] text-right">
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </motion.div>
  );
}
