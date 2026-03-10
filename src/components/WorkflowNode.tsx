"use client";

import { ReactNode } from "react";

export type NodeStatus = "idle" | "running" | "completed" | "error";

interface WorkflowNodeProps {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  status: NodeStatus;
  isSelected: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}

export default function WorkflowNode({
  icon,
  label,
  sublabel,
  status,
  isSelected,
  onClick,
  style,
}: WorkflowNodeProps) {
  const statusClass =
    status === "running"
      ? "node-running"
      : status === "completed"
      ? "node-completed"
      : status === "error"
      ? "node-error"
      : "";

  return (
    <div
      className={`workflow-node ${statusClass} ${isSelected ? "node-selected" : ""}`}
      style={style}
      onClick={onClick}
    >
      <div className="node-icon-wrap">
        <span className="node-icon">{icon}</span>
      </div>
      <div className="node-label">{label}</div>
      {sublabel && <div className="node-sublabel">{sublabel}</div>}
      {status === "running" && <div className="node-pulse-ring" />}
    </div>
  );
}
