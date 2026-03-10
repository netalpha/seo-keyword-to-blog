"use client";

import { ReactNode, useRef, useCallback, useState } from "react";

export type NodeStatus = "idle" | "running" | "completed" | "error";

interface WorkflowNodeProps {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  skillLabel?: string;
  status: NodeStatus;
  isSelected: boolean;
  onClick: () => void;
  position: { x: number; y: number };
  onDragEnd: (x: number, y: number) => void;
}

export default function WorkflowNode({
  icon,
  label,
  sublabel,
  skillLabel,
  status,
  isSelected,
  onClick,
  position,
  onDragEnd,
}: WorkflowNodeProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const wasDragged = useRef(false);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    const ds = dragState.current;
    ds.dragging = true;
    ds.startX = e.clientX;
    ds.startY = e.clientY;
    ds.origX = position.x;
    ds.origY = position.y;
    wasDragged.current = false;
    nodeRef.current?.setPointerCapture(e.pointerId);
  }, [position]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const ds = dragState.current;
    if (!ds.dragging) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      wasDragged.current = true;
    }
    setDragOffset({ x: dx, y: dy });
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    const ds = dragState.current;
    if (!ds.dragging) return;
    ds.dragging = false;
    nodeRef.current?.releasePointerCapture(e.pointerId);
    if (wasDragged.current) {
      const newX = ds.origX + (e.clientX - ds.startX);
      const newY = ds.origY + (e.clientY - ds.startY);
      onDragEnd(newX, newY);
    } else {
      onClick();
    }
    setDragOffset({ x: 0, y: 0 });
  }, [onClick, onDragEnd]);

  const statusClass =
    status === "running" ? "node-running"
    : status === "completed" ? "node-completed"
    : status === "error" ? "node-error"
    : "";

  const currentX = position.x + dragOffset.x;
  const currentY = position.y + dragOffset.y;

  return (
    <div
      ref={nodeRef}
      className={`workflow-node ${statusClass} ${isSelected ? "node-selected" : ""}`}
      style={{ left: currentX, top: currentY }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className="node-icon-wrap">
        <span className="node-icon">{icon}</span>
      </div>
      <div className="node-label">{label}</div>
      {sublabel && <div className="node-sublabel">{sublabel}</div>}
      {skillLabel && (
        <div className="node-skill-tag">{skillLabel}</div>
      )}
      {status === "running" && <div className="node-pulse-ring" />}
    </div>
  );
}
