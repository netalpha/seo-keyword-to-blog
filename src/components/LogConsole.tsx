import { useEffect, useRef } from "react";

export interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: "info" | "success" | "error" | "start";
}

export function LogConsole({ logs }: { logs: LogEntry[] }) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (logs.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 max-h-80 bg-[#0d1117] border border-[var(--border-color)] rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex flex-col z-50 overflow-hidden transform transition-all duration-300">
      <div className="flex items-center justify-between px-4 py-2 bg-[rgba(255,255,255,0.02)] border-b border-[var(--border-color)]">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
          <span className="ml-2 text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--text-muted)]">Live Process Logs</span>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {logs.map((log) => {
          let color = "text-[var(--text-secondary)]";
          let icon = "  ";
          if (log.type === "start") {
            color = "text-[var(--accent-cyan)]";
            icon = "▶︎";
          } else if (log.type === "success") {
            color = "text-[var(--accent-emerald)]";
            icon = "✓";
          } else if (log.type === "error") {
            color = "text-[var(--status-error)]";
            icon = "✗";
          } else if (log.type === "info") {
            color = "text-[var(--accent-indigo)]";
            icon = "ℹ";
          }

          return (
            <div key={log.id} className={`${color} flex gap-2 break-words items-start`}>
              <span className="text-gray-500 flex-shrink-0">[{log.time}]</span>
              <span className="flex-shrink-0 font-bold mt-[1px]">{icon}</span>
              <span className="flex-1">{log.message}</span>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
    </div>
  );
}
