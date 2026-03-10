"use client";

import { ReactNode } from "react";

export type StepStatus = "idle" | "running" | "completed" | "error";

export interface TechTag {
  label: string;
  type: "ai" | "api" | "script" | "mcp" | "skill";
}

export interface SkillOption {
  id: string;
  name: string;
  installs?: number;
}

interface StepCardProps {
  stepNumber: number;
  title: string;
  description: string;
  icon: ReactNode;
  status: StepStatus;
  onRun: () => void;
  disabled?: boolean;
  preview?: ReactNode;
  animationDelay?: number;
  seoScore?: number;
  wordCount?: number;
  errorMessage?: string;
  techTags: TechTag[];
  skillOptions?: SkillOption[];
  selectedSkillId?: string;
  onSkillChange?: (id: string) => void;
  isAutoRunning?: boolean;
}

const tagColors: Record<TechTag["type"], { bg: string; text: string; border: string }> = {
  ai: { bg: "rgba(139,92,246,0.12)", text: "#a78bfa", border: "rgba(139,92,246,0.25)" },
  api: { bg: "rgba(6,182,212,0.12)", text: "#22d3ee", border: "rgba(6,182,212,0.25)" },
  script: { bg: "rgba(245,158,11,0.12)", text: "#fbbf24", border: "rgba(245,158,11,0.25)" },
  mcp: { bg: "rgba(244,63,94,0.12)", text: "#fb7185", border: "rgba(244,63,94,0.25)" },
  skill: { bg: "rgba(16,185,129,0.12)", text: "#34d399", border: "rgba(16,185,129,0.25)" },
};

export default function StepCard({
  stepNumber,
  title,
  description,
  icon,
  status,
  onRun,
  disabled = false,
  preview,
  animationDelay = 0,
  seoScore,
  wordCount,
  errorMessage,
  techTags,
  skillOptions,
  selectedSkillId,
  onSkillChange,
  isAutoRunning = false,
}: StepCardProps) {
  const badgeClass =
    status === "running"
      ? "badge-running"
      : status === "completed"
      ? "badge-completed"
      : status === "error"
      ? "badge-error"
      : "badge-idle";

  const badgeText =
    status === "running"
      ? "Running..."
      : status === "completed"
      ? "Complete"
      : status === "error"
      ? "Error"
      : "Ready";

  const seoScoreClass =
    seoScore !== undefined
      ? seoScore >= 80
        ? "good"
        : seoScore >= 50
        ? "ok"
        : "bad"
      : "";

  const statusClass =
    status === "running"
      ? "active"
      : status === "completed"
      ? "completed"
      : status === "error"
      ? "error"
      : "";

  return (
    <div
      className={`glass-card ${statusClass} fade-in-up`}
      style={{ animationDelay: `${animationDelay}s`, opacity: 0 }}
    >
      <div className="flex flex-col lg:flex-row">
        {/* Left: step info */}
        <div className="p-6 lg:w-[340px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-color)]">
          {/* Header row */}
          <div className="flex items-start gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{
                background:
                  status === "completed"
                    ? "rgba(16, 185, 129, 0.15)"
                    : "rgba(99, 102, 241, 0.15)",
              }}
            >
              {icon}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-widest">
                Step {stepNumber}
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight">
                {title}
              </h3>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-[var(--text-secondary)] mb-4 leading-relaxed">
            {description}
          </p>

          {/* Tech tags & Skills */}
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex flex-wrap gap-1.5">
              {techTags.map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wide"
                  style={{
                    background: tagColors[tag.type].bg,
                    color: tagColors[tag.type].text,
                    border: `1px solid ${tagColors[tag.type].border}`,
                  }}
                >
                  {tag.type === "ai" && "🧠"}
                  {tag.type === "api" && "🔌"}
                  {tag.type === "script" && "📜"}
                  {tag.type === "mcp" && "⚙️"}
                  {tag.type === "skill" && "🎯"}
                  {tag.label}
                </span>
              ))}
            </div>

            {skillOptions && skillOptions.length > 0 && (
              <div className="mt-1">
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-1 block px-1">Active Skill Module</span>
                <select
                  className="input-field py-1.5 px-3 w-full text-[13px] font-medium cursor-pointer max-w-full bg-[rgba(15,23,42,0.8)]"
                  value={selectedSkillId}
                  onChange={(e) => onSkillChange && onSkillChange(e.target.value)}
                  disabled={isAutoRunning || status === "running"}
                >
                  {skillOptions.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} {opt.installs ? `(${opt.installs.toLocaleString()} ⬇)` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Status + meta row */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span className={`badge ${badgeClass}`}>
              {status === "running" && <span className="spinner" />}
              {badgeText}
            </span>
            {wordCount !== undefined && wordCount > 0 && (
              <span className="badge badge-idle">{wordCount.toLocaleString()} words</span>
            )}
            {seoScore !== undefined && (
              <div className={`seo-score ${seoScoreClass}`} style={{ width: 38, height: 38, fontSize: 13 }}>
                {seoScore}
              </div>
            )}
          </div>

          {/* Error message */}
          {status === "error" && errorMessage && (
            <div className="text-xs text-[var(--accent-rose)] bg-[rgba(244,63,94,0.08)] p-3 rounded-lg mb-4 break-words leading-relaxed">
              {errorMessage}
            </div>
          )}

          {/* Run button */}
          <button
            className="btn-primary w-full justify-center"
            onClick={onRun}
            disabled={disabled || status === "running"}
          >
            {status === "running" ? (
              <>
                <span className="spinner" /> Processing...
              </>
            ) : status === "completed" ? (
              "↻ Re-run this step"
            ) : (
              "▶ Run"
            )}
          </button>
        </div>

        {/* Right: result preview */}
        <div className="p-6 flex-1 min-w-0">
          <div className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-widest mb-3">
            Output Preview
          </div>
          {preview ? (
            preview
          ) : (
            <div className="content-preview flex items-center justify-center h-[200px] opacity-40">
              <div className="text-center">
                <div className="text-3xl mb-2 opacity-50">📋</div>
                <p className="text-sm">Run this step to see the output here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
