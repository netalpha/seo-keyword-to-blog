"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ContentPreviewProps {
  content: string;
  maxHeight?: number;
  showCopyButtons?: boolean;
}

export default function ContentPreview({
  content,
  maxHeight = 400,
  showCopyButtons = false,
}: ContentPreviewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  if (!content) {
    return (
      <div className="content-preview text-center py-8 opacity-50">
        <p>No content yet. Run this step to generate output.</p>
      </div>
    );
  }

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(content);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleCopyHtml = async () => {
    if (contentRef.current) {
      await navigator.clipboard.writeText(contentRef.current.innerHTML);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  return (
    <div className="relative">
      {showCopyButtons && (
        <div className="flex gap-2 mb-2 justify-end">
          <button
            onClick={handleCopyMarkdown}
            className="text-xs bg-[var(--card-bg)] border border-[var(--border-color)] px-3 py-1.5 rounded-md hover:bg-[var(--hover-bg)] transition-colors text-[var(--text-secondary)] font-medium"
          >
            {copiedMd ? "✓ Copied MD" : "Copy Markdown"}
          </button>
          <button
            onClick={handleCopyHtml}
            className="text-xs bg-[var(--card-bg)] border border-[var(--border-color)] px-3 py-1.5 rounded-md hover:bg-[var(--hover-bg)] transition-colors text-[var(--accent-cyan)] font-medium"
          >
            {copiedHtml ? "✓ Copied HTML" : "Copy HTML"}
          </button>
        </div>
      )}
      <div className="content-preview" style={{ maxHeight }}>
        <div ref={contentRef}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
