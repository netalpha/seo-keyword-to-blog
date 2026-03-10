"use client";

import { useState, useCallback, useRef } from "react";
import WorkflowNode from "@/components/WorkflowNode";
import ContentPreview from "@/components/ContentPreview";
import { LogConsole, LogEntry } from "@/components/LogConsole";

// Re-export types for compatibility
export type StepStatus = "idle" | "running" | "completed" | "error";

interface WorkflowState {
  keyword: string;
  skills: {
    redditSearch: string;
    blogGenerate: string;
    seoCheck: string;
    dehumanize: string;
    seoCheckFinal: string;
    seoCheckFinalAnalysis: string;
    publishShopify: string;
  };
  steps: {
    redditSearch: {
      status: StepStatus;
      questions: string[];
      error?: string;
    };
    blogGenerate: {
      status: StepStatus;
      content: string;
      wordCount: number;
      error?: string;
    };
    seoCheck: {
      status: StepStatus;
      seoScore: number;
      analysis: string;
      wordCount: number;
      error?: string;
    };
    dehumanize: {
      status: StepStatus;
      content: string;
      wordCount: number;
      error?: string;
    };
    seoCheckFinal: {
      status: StepStatus;
      content: string;
      wordCount: number;
      error?: string;
    };
    seoCheckFinalAnalysis: {
      status: StepStatus;
      seoScore: number;
      analysis: string;
      wordCount: number;
      error?: string;
    };
    publishShopify: {
      status: StepStatus;
      articleId?: string;
      handle?: string;
      message?: string;
      error?: string;
    };
  };
}

const initialState: WorkflowState = {
  keyword: "",
  skills: {
    redditSearch: "custom/reddit-json-api",
    blogGenerate: "custom/medical-seo-writer",
    seoCheck: "custom/seo-analyzer",
    dehumanize: "custom/humanizer",
    seoCheckFinal: "custom/seo-analyzer",
    seoCheckFinalAnalysis: "custom/seo-analyzer",
    publishShopify: "custom/shopify-admin-api",
  },
  steps: {
    redditSearch: { status: "idle", questions: [] },
    blogGenerate: { status: "idle", content: "", wordCount: 0 },
    seoCheck: { status: "idle", seoScore: 0, analysis: "", wordCount: 0 },
    dehumanize: { status: "idle", content: "", wordCount: 0 },
    seoCheckFinal: { status: "idle", content: "", wordCount: 0 },
    seoCheckFinalAnalysis: { status: "idle", seoScore: 0, analysis: "", wordCount: 0 },
    publishShopify: { status: "idle" },
  },
};

const SKILL_OPTIONS: Record<string, { id: string; name: string; installs?: number }[]> = {
  redditSearch: [
    { id: "custom/reddit-json-api", name: "Reddit JSON API (Internal)" },
    { id: "external/reddapi", name: "lignertys/reddapi", installs: 23 },
    { id: "external/reddit-post", name: "phy041/reddit-post", installs: 21 },
  ],
  blogGenerate: [
    { id: "custom/medical-seo-writer", name: "Medical SEO Writer (Internal)" },
    { id: "external/copywriter", name: "jeffallan/copywriter", installs: 26 },
  ],
  seoCheck: [
    { id: "custom/seo-analyzer", name: "SEO Analyzer (Internal)" },
    { id: "external/seo-audit", name: "seo-skills/seo-audit", installs: 139 },
  ],
  dehumanize: [
    { id: "custom/humanizer", name: "Humanizer (Internal)" },
    { id: "external/polish", name: "pbakaus/polish", installs: 4042 },
    { id: "external/humanizer", name: "daleseo/humanizer", installs: 841 },
  ],
  seoCheckFinal: [
    { id: "custom/seo-analyzer", name: "SEO Analyzer (Internal)" },
    { id: "external/seo-audit", name: "seo-skills/seo-audit", installs: 139 },
  ],
  seoCheckFinalAnalysis: [
    { id: "custom/seo-analyzer", name: "SEO Analyzer (Internal)" },
    { id: "external/seo-audit", name: "seo-skills/seo-audit", installs: 139 },
  ],
  publishShopify: [
    { id: "custom/shopify-admin-api", name: "Shopify Admin API (Internal)" },
    { id: "external/app-shopify-admin-graphql", name: "niccos/app-shopify-admin-graphql", installs: 10 },
  ],
};

// Node definitions for the canvas
const NODE_DEFS = [
  { key: "redditSearch" as const, icon: "🔍", label: "Reddit Search", sublabel: "Research" },
  { key: "blogGenerate" as const, icon: "✍️", label: "Blog Writer", sublabel: "Draft" },
  { key: "dehumanize" as const, icon: "🤖", label: "De-Humanize", sublabel: "Rewrite" },
  { key: "seoCheck" as const, icon: "📊", label: "SEO Analyzer", sublabel: "Pass 1" },
  { key: "seoCheckFinal" as const, icon: "✅", label: "SEO Polish", sublabel: "Surgical" },
  { key: "seoCheckFinalAnalysis" as const, icon: "🏆", label: "Final SEO", sublabel: "Pass 2" },
  { key: "publishShopify" as const, icon: "🛍️", label: "Publish", sublabel: "Shopify" },
];

// Initial node canvas positions (x, y) — laid out like n8n with a turn
const INITIAL_NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  redditSearch:          { x: 80,  y: 120 },
  blogGenerate:          { x: 240, y: 120 },
  dehumanize:            { x: 400, y: 120 },
  seoCheck:              { x: 560, y: 120 },
  seoCheckFinal:         { x: 560, y: 280 },
  seoCheckFinalAnalysis: { x: 400, y: 280 },
  publishShopify:        { x: 240, y: 280 },
};

// Connection definitions (from → to)
const CONNECTIONS = [
  { from: "redditSearch", to: "blogGenerate" },
  { from: "blogGenerate", to: "dehumanize" },
  { from: "dehumanize", to: "seoCheck" },
  { from: "seoCheck", to: "seoCheckFinal" },
  { from: "seoCheckFinal", to: "seoCheckFinalAnalysis" },
  { from: "seoCheckFinalAnalysis", to: "publishShopify" },
];

function getNodeCenter(pos: { x: number; y: number }) {
  return { cx: pos.x + 50, cy: pos.y + 50 };
}

function makePath(fromPos: { x: number; y: number }, toPos: { x: number; y: number }) {
  const from = getNodeCenter(fromPos);
  const to = getNodeCenter(toPos);
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;

  if (Math.abs(dy) < 20) {
    return `M${from.cx},${from.cy} L${to.cx},${to.cy}`;
  }
  const mx = from.cx + dx / 2;
  return `M${from.cx},${from.cy} C${mx},${from.cy} ${mx},${to.cy} ${to.cx},${to.cy}`;
}

function getSkillLabel(skillId: string): string {
  // Extract a short display name from the skill ID
  const parts = skillId.split("/");
  const name = parts[parts.length - 1];
  return name.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

type StepKey = keyof WorkflowState["steps"];

export default function WorkflowCanvas() {
  const [state, setState] = useState<WorkflowState>(initialState);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [selectedModel, setSelectedModel] = useState("kimi-for-coding");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedNode, setSelectedNode] = useState<StepKey | null>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({ ...INITIAL_NODE_POSITIONS });
  const activeJobIdRef = useRef<string>("");

  const addLog = useCallback((message: string, type: LogEntry["type"]) => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    const id = Date.now().toString() + Math.random().toString();
    setLogs((prev) => [...prev, { id, time, message, type }]);
  }, []);

  const saveStage = useCallback(
    async (stageName: string, content: string | object, ext: string = "md") => {
      if (!activeJobIdRef.current) {
        const title = state.keyword ? state.keyword.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase() : "job";
        activeJobIdRef.current = `${title}-${new Date().toISOString().replace(/[:.]/g, "-")}`;
      }
      const contentStr = typeof content === "string" ? content : JSON.stringify(content, null, 2);
      try {
        await fetch("/api/save-stage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: activeJobIdRef.current,
            stageName,
            content: contentStr,
            extension: ext,
            settings: { keyword: state.keyword, model: selectedModel, skills: state.skills },
          }),
        });
      } catch (err) {
        console.error("Failed to save stage", err);
      }
    },
    [state.keyword, selectedModel, state.skills]
  );

  const updateStep = useCallback(
    (stepKey: StepKey, updates: Partial<WorkflowState["steps"][typeof stepKey]>) => {
      setState((prev) => ({
        ...prev,
        steps: { ...prev.steps, [stepKey]: { ...prev.steps[stepKey], ...updates } },
      }));
    },
    []
  );

  const updateSkill = useCallback((stepKey: keyof WorkflowState["skills"], skillId: string) => {
    setState((prev) => ({
      ...prev,
      skills: { ...prev.skills, [stepKey]: skillId },
    }));
  }, []);

  // === Step Callbacks (unchanged logic) ===

  const runRedditSearch = useCallback(async () => {
    if (!state.keyword.trim()) return;
    updateStep("redditSearch", { status: "running", questions: [], error: undefined });
    addLog(`Applying '${state.skills.redditSearch}' for keyword: "${state.keyword}"`, "start");
    try {
      const res = await fetch("/api/reddit-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: state.keyword, skillId: state.skills.redditSearch }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      updateStep("redditSearch", { status: "completed", questions: data.questions });
      addLog(`Found ${data.questions.length} questions from Reddit.`, "success");
      await saveStage("01_reddit-search", data.questions, "json");
      return data.questions;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      updateStep("redditSearch", { status: "error", error: msg });
      addLog(`Reddit Research Failed: ${msg}`, "error");
      return null;
    }
  }, [state.keyword, state.skills.redditSearch, updateStep, addLog, saveStage]);

  const runBlogGenerate = useCallback(
    async (questionsOverride?: string[]) => {
      const questions = questionsOverride || state.steps.redditSearch.questions;
      if (questions.length === 0) return;
      updateStep("blogGenerate", { status: "running", content: "", wordCount: 0, error: undefined });
      addLog(`Applying '${state.skills.blogGenerate}' via ${selectedModel}...`, "start");
      try {
        const res = await fetch("/api/generate-blog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keyword: state.keyword, questions, model: selectedModel, skillId: state.skills.blogGenerate }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        updateStep("blogGenerate", { status: "completed", content: data.content, wordCount: data.wordCount });
        addLog(`Blog Generated. Word count: ${data.wordCount}`, "success");
        await saveStage("02_generate-blog", data.content);
        return data.content;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        updateStep("blogGenerate", { status: "error", error: msg });
        addLog(`Blog Generation Failed: ${msg}`, "error");
        return null;
      }
    },
    [state.keyword, state.steps.redditSearch.questions, state.skills.blogGenerate, updateStep, selectedModel, addLog, saveStage]
  );

  const runDehumanize = useCallback(
    async (contentOverride?: string) => {
      const content = contentOverride || state.steps.blogGenerate.content;
      if (!content) return;
      updateStep("dehumanize", { status: "running", content: "", wordCount: 0, error: undefined });
      addLog(`Applying '${state.skills.dehumanize}' via ${selectedModel}...`, "start");
      try {
        const res = await fetch("/api/dehumanize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, model: selectedModel, skillId: state.skills.dehumanize }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        updateStep("dehumanize", { status: "completed", content: data.content, wordCount: data.wordCount });
        addLog(`Humanize Rewriter completed successfully.`, "success");
        await saveStage("03_dehumanize", data.content);
        return data.content;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        updateStep("dehumanize", { status: "error", error: msg });
        addLog(`Humanize Rewriter Failed: ${msg}`, "error");
        return null;
      }
    },
    [state.steps.blogGenerate.content, state.skills.dehumanize, updateStep, selectedModel, addLog, saveStage]
  );

  const runSeoCheck = useCallback(
    async (contentOverride?: string) => {
      const content = contentOverride || state.steps.dehumanize.content;
      if (!content) return;
      updateStep("seoCheck", { status: "running", seoScore: 0, analysis: "", wordCount: 0, error: undefined });
      addLog(`Applying '${state.skills.seoCheck}' (Pass 1) via ${selectedModel}...`, "start");
      try {
        const res = await fetch("/api/seo-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, keyword: state.keyword, model: selectedModel, skillId: state.skills.seoCheck }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        updateStep("seoCheck", { status: "completed", seoScore: data.seoScore, analysis: data.analysis, wordCount: data.wordCount });
        addLog(`SEO Analysis completed. Score: ${data.seoScore}/100`, "success");
        const artifactContent = `# SEO Score: ${data.seoScore}/100\n\n${data.analysis}`;
        await saveStage("04_seo-check-pass1", artifactContent, "md");
        return data.analysis;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        updateStep("seoCheck", { status: "error", error: msg });
        addLog(`SEO Check Failed: ${msg}`, "error");
        return null;
      }
    },
    [state.keyword, state.steps.dehumanize.content, state.skills.seoCheck, updateStep, selectedModel, addLog, saveStage]
  );

  const runSeoPolish = useCallback(
    async (contentOverride?: string, analysisOverride?: string) => {
      const content = contentOverride || state.steps.dehumanize.content;
      const analysis = analysisOverride || state.steps.seoCheck.analysis;
      if (!content || !analysis) return;
      updateStep("seoCheckFinal", { status: "running", content: "", wordCount: 0, error: undefined });
      addLog(`Applying '${state.skills.seoCheckFinal}' (Surgical Polish) via ${selectedModel}...`, "start");
      try {
        const res = await fetch("/api/seo-polish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, analysis, keyword: state.keyword, model: selectedModel, skillId: state.skills.seoCheckFinal }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        updateStep("seoCheckFinal", { status: "completed", content: data.content, wordCount: data.wordCount });
        addLog(`Surgical SEO Polish completed successfully.`, "success");
        await saveStage("05_seo-polish", data.content);
        return data.content;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        updateStep("seoCheckFinal", { status: "error", error: msg });
        addLog(`Surgical SEO Polish Failed: ${msg}`, "error");
        return null;
      }
    },
    [state.keyword, state.steps.dehumanize.content, state.steps.seoCheck.analysis, state.skills.seoCheckFinal, updateStep, selectedModel, addLog, saveStage]
  );

  const runSeoCheckFinalAnalysis = useCallback(
    async (contentOverride?: string) => {
      const content = contentOverride || state.steps.seoCheckFinal.content;
      if (!content) return;
      updateStep("seoCheckFinalAnalysis", { status: "running", seoScore: 0, analysis: "", wordCount: 0, error: undefined });
      addLog(`Applying '${state.skills.seoCheckFinalAnalysis}' (Post-Polish Pass) via ${selectedModel}...`, "start");
      try {
        const res = await fetch("/api/seo-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, keyword: state.keyword, model: selectedModel, skillId: state.skills.seoCheckFinalAnalysis }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        updateStep("seoCheckFinalAnalysis", { status: "completed", seoScore: data.seoScore, analysis: data.analysis, wordCount: data.wordCount });
        addLog(`Post-Polish SEO Analysis completed. Score: ${data.seoScore}/100`, "success");
        const artifactContent = `# SEO Score: ${data.seoScore}/100\n\n${data.analysis}`;
        await saveStage("06_seo-check-pass2", artifactContent, "md");
        return data.analysis;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        updateStep("seoCheckFinalAnalysis", { status: "error", error: msg });
        addLog(`Post-Polish SEO Check Failed: ${msg}`, "error");
        return null;
      }
    },
    [state.keyword, state.steps.seoCheckFinal.content, state.skills.seoCheckFinalAnalysis, updateStep, selectedModel, addLog, saveStage]
  );

  const runPublishShopify = useCallback(async () => {
    const content = state.steps.seoCheckFinal.content;
    if (!content) return;
    const titleMatch = content.match(/^#\s+(.+)/m);
    const title = titleMatch ? titleMatch[1] : `${state.keyword} Guide`;
    const metaMatch = content.match(/\*\*Meta Description:\*\*\s*(.+)/i);
    const metaDescription = metaMatch ? metaMatch[1] : undefined;
    updateStep("publishShopify", { status: "running", error: undefined, message: undefined });
    addLog(`Applying '${state.skills.publishShopify}'...`, "start");
    try {
      const res = await fetch("/api/publish-shopify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, metaDescription, skillId: state.skills.publishShopify }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      updateStep("publishShopify", { status: "completed", articleId: data.articleId, handle: data.handle, message: data.message });
      addLog(`Publish successful! Article ID: ${data.articleId}`, "success");
      await saveStage("07_publish", { articleId: data.articleId, handle: data.handle, message: data.message }, "json");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      updateStep("publishShopify", { status: "error", error: msg });
      addLog(`Shopify Publish Failed: ${msg}`, "error");
    }
  }, [state.keyword, state.steps.seoCheckFinal.content, state.skills.publishShopify, updateStep, addLog, saveStage]);

  const runAll = useCallback(async () => {
    if (!state.keyword.trim()) return;
    setIsAutoRunning(true);
    setLogs([]);
    const title = state.keyword.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
    activeJobIdRef.current = `${title}-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    addLog(`🚀 Full Pipeline Triggered for "${state.keyword}"`, "info");

    const questions = await runRedditSearch();
    if (!questions) { setIsAutoRunning(false); return; }

    const blogContent = await runBlogGenerate(questions);
    if (!blogContent) { setIsAutoRunning(false); return; }

    const humanizedContent = await runDehumanize(blogContent);
    if (!humanizedContent) { setIsAutoRunning(false); return; }

    const seoAnalysis = await runSeoCheck(humanizedContent);
    if (!seoAnalysis) { setIsAutoRunning(false); return; }

    const polishedContent = await runSeoPolish(humanizedContent, seoAnalysis as string);
    if (!polishedContent) { setIsAutoRunning(false); return; }

    const finalSeoAnalysisObj = await runSeoCheckFinalAnalysis(polishedContent as string);
    if (!finalSeoAnalysisObj) { setIsAutoRunning(false); return; }

    addLog(`✅ Pipeline complete. Ready for publishing.`, "success");
    setIsAutoRunning(false);
  }, [state.keyword, runRedditSearch, runBlogGenerate, runDehumanize, runSeoCheck, runSeoPolish, runSeoCheckFinalAnalysis, addLog]);

  // Run map for individual step buttons
  const RUN_MAP: Record<StepKey, () => void> = {
    redditSearch: runRedditSearch,
    blogGenerate: () => runBlogGenerate(),
    dehumanize: () => runDehumanize(),
    seoCheck: () => runSeoCheck(),
    seoCheckFinal: () => runSeoPolish(),
    seoCheckFinalAnalysis: () => runSeoCheckFinalAnalysis(),
    publishShopify: runPublishShopify,
  };

  const { steps } = state;
  const completedCount = Object.values(steps).filter((s) => s.status === "completed").length;

  // Get connection status
  function getConnectionStatus(fromKey: string, toKey: string) {
    const fromStatus = steps[fromKey as StepKey]?.status;
    const toStatus = steps[toKey as StepKey]?.status;
    if (toStatus === "running") return "running";
    if (fromStatus === "completed" && toStatus === "completed") return "completed";
    return "";
  }

  // Render detail panel content for selected node
  function renderDetailPanel() {
    if (!selectedNode) {
      return (
        <div className="detail-panel-empty">
          <div className="text-center text-[var(--text-muted)]">
            <div className="text-4xl mb-3 opacity-40">👆</div>
            <p className="text-sm">Click a node to view details</p>
          </div>
        </div>
      );
    }

    const nodeDef = NODE_DEFS.find((n) => n.key === selectedNode)!;
    const stepData = steps[selectedNode];
    const skills = SKILL_OPTIONS[selectedNode];
    const selectedSkillId = state.skills[selectedNode as keyof WorkflowState["skills"]];

    const badgeClass =
      stepData.status === "running" ? "badge-running"
      : stepData.status === "completed" ? "badge-completed"
      : stepData.status === "error" ? "badge-error"
      : "badge-idle";

    const badgeText =
      stepData.status === "running" ? "Running..."
      : stepData.status === "completed" ? "Complete"
      : stepData.status === "error" ? "Error"
      : "Ready";

    // Determine content preview
    let previewContent: React.ReactNode = null;
    const showCopy = selectedNode === "dehumanize" || selectedNode === "seoCheckFinal";

    if (selectedNode === "redditSearch") {
      const q = (stepData as typeof steps.redditSearch).questions;
      if (q.length > 0) {
        previewContent = (
          <div className="content-preview" style={{ maxHeight: 400 }}>
            <h4 className="text-xs font-semibold text-[var(--accent-cyan)] mb-3 uppercase tracking-wider">🎯 Top Questions</h4>
            <ol className="space-y-2">
              {q.map((question, i) => (
                <li key={i} className="text-sm text-[var(--text-secondary)] flex gap-2">
                  <span className="text-[var(--accent-indigo)] font-bold flex-shrink-0">{i + 1}.</span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          </div>
        );
      }
    } else if (selectedNode === "blogGenerate" || selectedNode === "dehumanize" || selectedNode === "seoCheckFinal") {
      const c = (stepData as typeof steps.blogGenerate).content;
      if (c) previewContent = <ContentPreview content={c} maxHeight={400} showCopyButtons={showCopy} />;
    } else if (selectedNode === "seoCheck" || selectedNode === "seoCheckFinalAnalysis") {
      const a = (stepData as typeof steps.seoCheck).analysis;
      if (a) previewContent = <ContentPreview content={a} maxHeight={400} />;
    } else if (selectedNode === "publishShopify") {
      const pub = stepData as typeof steps.publishShopify;
      if (pub.message) {
        previewContent = (
          <div className="content-preview" style={{ maxHeight: 200 }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[var(--accent-emerald)] text-lg">✓</span>
              <span className="text-[var(--accent-emerald)] font-semibold text-sm">{pub.message}</span>
            </div>
            {pub.handle && <p className="text-xs text-[var(--text-secondary)]">Handle: <code className="text-[var(--accent-cyan)]">{pub.handle}</code></p>}
            {pub.articleId && <p className="text-xs text-[var(--text-secondary)]">Article ID: <code className="text-[var(--accent-cyan)]">{pub.articleId}</code></p>}
          </div>
        );
      }
    }

    // Word count and SEO score
    const wordCount = "wordCount" in stepData ? (stepData as { wordCount: number }).wordCount : 0;
    const seoScore = "seoScore" in stepData ? (stepData as { seoScore: number }).seoScore : undefined;
    const seoScoreClass = seoScore !== undefined ? (seoScore >= 80 ? "good" : seoScore >= 50 ? "ok" : "bad") : "";
    const errorMessage = stepData.error;

    return (
      <div className="detail-panel" key={selectedNode}>
        <div className="p-6 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{nodeDef.icon}</span>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{nodeDef.label}</h2>
                <p className="text-xs text-[var(--text-muted)]">{nodeDef.sublabel}</p>
              </div>
            </div>
            <button onClick={() => setSelectedNode(null)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xl transition-colors">✕</button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Status Row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`badge ${badgeClass}`}>
              {stepData.status === "running" && <span className="spinner" />}
              {badgeText}
            </span>
            {wordCount > 0 && <span className="badge badge-idle">{wordCount.toLocaleString()} words</span>}
            {seoScore !== undefined && seoScore > 0 && (
              <div className={`seo-score ${seoScoreClass}`} style={{ width: 38, height: 38, fontSize: 13 }}>{seoScore}</div>
            )}
          </div>

          {/* Skill Selector */}
          {skills && skills.length > 0 && (
            <div>
              <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-1 block">Active Skill Module</span>
              <select
                className="input-field py-1.5 px-3 w-full text-[13px] font-medium cursor-pointer bg-[rgba(15,23,42,0.8)]"
                value={selectedSkillId}
                onChange={(e) => updateSkill(selectedNode as keyof WorkflowState["skills"], e.target.value)}
                disabled={isAutoRunning || stepData.status === "running"}
              >
                {skills.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} {opt.installs ? `(${opt.installs.toLocaleString()} ⬇)` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Error */}
          {stepData.status === "error" && errorMessage && (
            <div className="text-xs text-[var(--accent-rose)] bg-[rgba(244,63,94,0.08)] p-3 rounded-lg break-words leading-relaxed">
              {errorMessage}
            </div>
          )}

          {/* Run Button */}
          <button
            className="btn-primary w-full justify-center"
            onClick={RUN_MAP[selectedNode]}
            disabled={stepData.status === "running" || isAutoRunning}
          >
            {stepData.status === "running" ? (
              <><span className="spinner" /> Processing...</>
            ) : stepData.status === "completed" ? (
              "↻ Re-run this step"
            ) : (
              "▶ Run"
            )}
          </button>

          {/* Output Preview */}
          <div>
            <div className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-widest mb-3">Output Preview</div>
            {previewContent || (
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

  return (
    <div className="canvas-wrapper">
      {/* Header */}
      <div className="canvas-header">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
            SEO Keyword → Blog
          </h1>
          <span className="text-xs text-[var(--text-muted)]">{completedCount}/7 steps</span>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input-field py-2 px-3 min-w-[150px] cursor-pointer text-sm"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={isAutoRunning}
          >
            <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
            <option value="kimi-for-coding">Kimi for Coding</option>
            <option value="kimi-k2-thinking">Kimi K2 Thinking</option>
          </select>
          <input
            type="text"
            className="input-field min-w-[200px] text-sm"
            placeholder="Enter keyword..."
            value={state.keyword}
            onChange={(e) => setState((prev) => ({ ...prev, keyword: e.target.value }))}
            onKeyDown={(e) => { if (e.key === "Enter") runAll(); }}
          />
          <button
            className="btn-primary run-all-btn px-5 py-2.5 whitespace-nowrap text-sm"
            onClick={runAll}
            disabled={!state.keyword.trim() || isAutoRunning}
          >
            {isAutoRunning ? (<><span className="spinner" /> Running...</>) : ("🚀 Run All")}
          </button>
        </div>
      </div>

      {/* Canvas + Detail Panel */}
      <div className="canvas-body">
        {/* Canvas Area */}
        <div className="canvas-area">
          {/* SVG Connections */}
          <svg className="canvas-svg" width="100%" height="100%">
            {CONNECTIONS.map((conn) => (
              <path
                key={`${conn.from}-${conn.to}`}
                d={makePath(nodePositions[conn.from], nodePositions[conn.to])}
                className={`connection-line ${getConnectionStatus(conn.from, conn.to)}`}
              />
            ))}
          </svg>

          {/* Nodes */}
          <div className="canvas-nodes">
            {NODE_DEFS.map((node) => (
              <WorkflowNode
                key={node.key}
                icon={node.icon}
                label={node.label}
                sublabel={node.sublabel}
                skillLabel={getSkillLabel(state.skills[node.key as keyof WorkflowState["skills"]])}
                status={steps[node.key].status}
                isSelected={selectedNode === node.key}
                onClick={() => setSelectedNode(selectedNode === node.key ? null : node.key)}
                position={nodePositions[node.key]}
                onDragEnd={(x, y) => setNodePositions(prev => ({ ...prev, [node.key]: { x, y } }))}
              />
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        {renderDetailPanel()}
      </div>

      {/* Floating Log Console */}
      <LogConsole logs={logs} />
    </div>
  );
}
