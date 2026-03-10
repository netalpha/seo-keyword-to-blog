"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ContentPreviewProps {
  content: string;
  maxHeight?: number;
}

export default function ContentPreview({
  content,
  maxHeight = 400,
}: ContentPreviewProps) {
  if (!content) {
    return (
      <div className="content-preview text-center py-8 opacity-50">
        <p>No content yet. Run this step to generate output.</p>
      </div>
    );
  }

  return (
    <div className="content-preview" style={{ maxHeight }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
