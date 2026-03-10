"use client";

import { useState, useCallback, useRef } from "react";
import StepCard, { StepStatus, TechTag } from "@/components/StepCard";
import ContentPreview from "@/components/ContentPreview";
import { LogConsole, LogEntry } from "@/components/LogConsole";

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
    seoCheck: {
      status: "idle",
      seoScore: 0,
      analysis: "",
      wordCount: 0,
    },
    dehumanize: { status: "idle", content: "", wordCount: 0 },
    seoCheckFinal: {
      status: "idle",
      content: "",
      wordCount: 0,
    },
    seoCheckFinalAnalysis: {
      status: "idle",
      seoScore: 0,
      analysis: "",
      wordCount: 0,
    },
    publishShopify: { status: "idle" },
  },
};

const SKILL_OPTIONS = {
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

const getStepTechTags = (step: string, model: string): TechTag[] => {
  let modelLabel = "Gemini 2.0 Flash";
  if (model === "kimi-for-coding") modelLabel = "Kimi for Coding";
  else if (model === "kimi-k2-thinking") modelLabel = "Kimi K2 Thinking";
  
  const tags: Record<string, TechTag[]> = {
    redditSearch: [
      { label: "Filter Logic", type: "script" },
    ],
    blogGenerate: [
      { label: modelLabel, type: "ai" },
    ],
    seoCheck: [
      { label: modelLabel, type: "ai" },
    ],
    dehumanize: [
      { label: modelLabel, type: "ai" },
    ],
    seoCheckFinal: [
      { label: modelLabel, type: "ai" },
    ],
    seoCheckFinalAnalysis: [
      { label: modelLabel, type: "ai" },
    ],
    publishShopify: [
      { label: "Publisher Script", type: "script" },
    ],
  };
  return tags[step] || [];
};

export default function WorkflowCanvas() {
  const [state, setState] = useState<WorkflowState>(initialState);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [selectedModel, setSelectedModel] = useState("kimi-for-coding");
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const activeJobIdRef = useRef<string>("");

  const addLog = useCallback((message: string, type: LogEntry["type"]) => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    const id = Date.now().toString() + Math.random().toString();
    setLogs((prev) => [...prev, { id, time, message, type }]);
  }, []);

  const saveStage = useCallback(
    async (stageName: string, content: string | any[] | object, ext: string = "md") => {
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
            settings: { 
              keyword: state.keyword, 
              model: selectedModel, 
              skills: state.skills 
            }
          })
        });
      } catch (err) {
        console.error("Failed to save stage", err);
      }
    },
    [state.keyword, selectedModel, state.skills]
  );

  const updateStep = useCallback(
    (
      stepKey: keyof WorkflowState["steps"],
      updates: Partial<WorkflowState["steps"][typeof stepKey]>
    ) => {
      setState((prev) => ({
        ...prev,
        steps: {
          ...prev.steps,
          [stepKey]: { ...prev.steps[stepKey], ...updates },
        },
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

  // Step 1: Reddit Search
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
  }, [state.keyword, state.skills.redditSearch, updateStep, addLog]);

  // Step 2: Generate Blog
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
    [state.keyword, state.steps.redditSearch.questions, state.skills.blogGenerate, updateStep, selectedModel, addLog]
  );

  // Step 3: SEO Check (first pass)
  const runSeoCheck = useCallback(
    async (contentOverride?: string) => {
      const content = contentOverride || state.steps.blogGenerate.content;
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
    [state.keyword, state.steps.dehumanize.content, state.skills.seoCheck, updateStep, selectedModel, addLog]
  );

  // Step 3: De-humanize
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
    [state.steps.blogGenerate.content, state.skills.dehumanize, updateStep, selectedModel, addLog]
  );

  // Step 5: SEO Surgical Polish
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
    [state.keyword, state.steps.dehumanize.content, state.steps.seoCheck.analysis, state.skills.seoCheckFinal, updateStep, selectedModel, addLog]
  );

  // Step 6: Final SEO Check (Post-Polish Analyzer)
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
    [state.keyword, state.steps.seoCheckFinal.content, state.skills.seoCheckFinalAnalysis, updateStep, selectedModel, addLog]
  );

  // Step 7: Publish to Shopify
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
  }, [state.keyword, state.steps.seoCheckFinal.content, state.skills.publishShopify, updateStep, addLog]);

  // Run All Steps Sequentially
  const runAll = useCallback(async () => {
    if (!state.keyword.trim()) return;
    setIsAutoRunning(true);
    setLogs([]); // Clear logs on new unified run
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

    // Continue running to post-polish check
    const finalSeoAnalysisObj = await runSeoCheckFinalAnalysis(polishedContent as string);
    if (!finalSeoAnalysisObj) { setIsAutoRunning(false); return; }

    addLog(`✅ Pipeline complete. Ready for publishing.`, "success");
    setIsAutoRunning(false);
  }, [state.keyword, runRedditSearch, runBlogGenerate, runDehumanize, runSeoCheck, runSeoPolish, runSeoCheckFinalAnalysis, state.steps.seoCheckFinal.content, addLog]);

  const { steps } = state;

  // Count completed steps
  const completedCount = Object.values(steps).filter((s) => s.status === "completed").length;

  return (
    <div className="min-h-screen relative">
      {/* Background orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      {/* Header */}
      <header className="relative z-10 px-6 md:px-12 lg:px-16 py-8 border-b border-[var(--border-color)] sticky top-0 bg-[rgba(10,14,26,0.85)] backdrop-blur-xl">
        <div className="max-w-[1000px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Reddit → Blog Workflow
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Automated content pipeline &middot; {completedCount}/7 steps completed
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-1 px-1">AI Model</span>
                <select
                  className="input-field py-2 px-3 min-w-[160px] cursor-pointer"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={isAutoRunning}
                >
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                  <option value="kimi-for-coding">Kimi for Coding</option>
                  <option value="kimi-k2-thinking">Kimi K2 Thinking</option>
                </select>
              </div>
              <div className="flex flex-col flex-1 min-w-[220px]">
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-1 px-1">Target Keyword</span>
                <input
                  type="text"
                  className="input-field w-full"
                  placeholder="Enter keyword..."
                  value={state.keyword}
                  onChange={(e) => setState((prev) => ({ ...prev, keyword: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === "Enter") runAll(); }}
                />
              </div>
              <div className="pt-4 md:pt-5">
                <button
                  className="btn-primary run-all-btn px-6 py-3 whitespace-nowrap"
                  onClick={runAll}
                  disabled={!state.keyword.trim() || isAutoRunning}
                >
                  {isAutoRunning ? (
                    <><span className="spinner" /> Running...</>
                  ) : (
                    "🚀 Run All"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Workflow Steps — Vertical layout */}
      <main className="relative z-10 px-6 md:px-12 lg:px-16 py-10">
        <div className="max-w-[1000px] mx-auto space-y-6">
          {/* Step 1: Reddit Search */}
          <StepCard
            stepNumber={1}
            title="Reddit Research"
            description="Search Reddit for the top 10 most-asked questions about your keyword using the Reddit JSON API."
            icon="🔍"
            status={steps.redditSearch.status}
            onRun={runRedditSearch}
            disabled={!state.keyword.trim() || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.1}
            errorMessage={steps.redditSearch.error}
            techTags={getStepTechTags("redditSearch", selectedModel)}
            skillOptions={SKILL_OPTIONS.redditSearch}
            selectedSkillId={state.skills.redditSearch}
            onSkillChange={(val) => updateSkill("redditSearch", val)}
            preview={
              steps.redditSearch.questions.length > 0 ? (
                <div className="content-preview" style={{ maxHeight: 300 }}>
                  <h4 className="text-xs font-semibold text-[var(--accent-cyan)] mb-3 uppercase tracking-wider">
                    🎯 Top 10 Questions Found on Reddit
                  </h4>
                  <ol className="space-y-2">
                    {steps.redditSearch.questions.map((q, i) => (
                      <li key={i} className="text-sm text-[var(--text-secondary)] flex gap-2">
                        <span className="text-[var(--accent-indigo)] font-bold flex-shrink-0">{i + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : undefined
            }
          />

          {/* Connector */}
          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.redditSearch.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 2: Blog Generator */}
          <StepCard
            stepNumber={2}
            title="Blog Writer"
            description="Generate a comprehensive 2000-word SEO-optimized blog post addressing the top Reddit questions."
            icon="✍️"
            status={steps.blogGenerate.status}
            onRun={() => runBlogGenerate()}
            disabled={steps.redditSearch.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.15}
            wordCount={steps.blogGenerate.wordCount}
            errorMessage={steps.blogGenerate.error}
            techTags={getStepTechTags("blogGenerate", selectedModel)}
            skillOptions={SKILL_OPTIONS.blogGenerate}
            selectedSkillId={state.skills.blogGenerate}
            onSkillChange={(val) => updateSkill("blogGenerate", val)}
            preview={
              steps.blogGenerate.content ? (
                <ContentPreview content={steps.blogGenerate.content} maxHeight={300} />
              ) : undefined
            }
          />

          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.blogGenerate.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 3: De-humanize */}
          <StepCard
            stepNumber={3}
            title="De-Humanize Rewriter"
            description="Rewrite the initial draft to sound natural, engaging, and human BEFORE optimizing for SEO."
            icon="🤖"
            status={steps.dehumanize.status}
            onRun={() => runDehumanize()}
            disabled={steps.blogGenerate.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.2}
            wordCount={steps.dehumanize.wordCount}
            errorMessage={steps.dehumanize.error}
            techTags={getStepTechTags("dehumanize", selectedModel)}
            skillOptions={SKILL_OPTIONS.dehumanize}
            selectedSkillId={state.skills.dehumanize}
            onSkillChange={(val) => updateSkill("dehumanize", val)}
            preview={
              steps.dehumanize.content ? (
                <ContentPreview content={steps.dehumanize.content} maxHeight={300} showCopyButtons />
              ) : undefined
            }
          />

          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.dehumanize.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 4: SEO Check */}
          <StepCard
            stepNumber={4}
            title="SEO Analyzer (Read Only)"
            description="Analyze the humanized content for keyword density and heading structure. Only generates an audit report."
            icon="📊"
            status={steps.seoCheck.status}
            onRun={() => runSeoCheck()}
            disabled={steps.dehumanize.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.25}
            seoScore={steps.seoCheck.status === "completed" ? steps.seoCheck.seoScore : undefined}
            wordCount={steps.seoCheck.wordCount}
            errorMessage={steps.seoCheck.error}
            techTags={getStepTechTags("seoCheck", selectedModel)}
            skillOptions={SKILL_OPTIONS.seoCheck}
            selectedSkillId={state.skills.seoCheck}
            onSkillChange={(val) => updateSkill("seoCheck", val)}
            preview={
              steps.seoCheck.analysis ? (
                <ContentPreview content={steps.seoCheck.analysis} maxHeight={300} />
              ) : undefined
            }
          />

          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.seoCheck.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 5: Final SEO Polish */}
          <StepCard
            stepNumber={5}
            title="SEO Surgical Polish"
            description="Perform surgical, non-destructive edits to inject keywords and fix SEO flaws without breaking the human tone."
            icon="✅"
            status={steps.seoCheckFinal.status}
            onRun={() => runSeoPolish()}
            disabled={steps.seoCheck.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.3}
            wordCount={steps.seoCheckFinal.wordCount}
            errorMessage={steps.seoCheckFinal.error}
            techTags={getStepTechTags("seoCheckFinal", selectedModel)}
            skillOptions={SKILL_OPTIONS.seoCheckFinal}
            selectedSkillId={state.skills.seoCheckFinal}
            onSkillChange={(val) => updateSkill("seoCheckFinal", val)}
            preview={
              steps.seoCheckFinal.content ? (
                <ContentPreview content={steps.seoCheckFinal.content} maxHeight={300} showCopyButtons />
              ) : undefined
            }
          />

          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.seoCheckFinal.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 6: Post-Polish SEO Check */}
          <StepCard
            stepNumber={6}
            title="Final SEO Score Verification"
            description="Re-analyze the polished content to verify if the SEO score has improved without ruining tone."
            icon="🏆"
            status={steps.seoCheckFinalAnalysis.status}
            onRun={() => runSeoCheckFinalAnalysis()}
            disabled={steps.seoCheckFinal.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.35}
            seoScore={steps.seoCheckFinalAnalysis.status === "completed" ? steps.seoCheckFinalAnalysis.seoScore : undefined}
            wordCount={steps.seoCheckFinalAnalysis.wordCount}
            errorMessage={steps.seoCheckFinalAnalysis.error}
            techTags={getStepTechTags("seoCheckFinalAnalysis", selectedModel)}
            skillOptions={SKILL_OPTIONS.seoCheckFinalAnalysis}
            selectedSkillId={state.skills.seoCheckFinalAnalysis}
            onSkillChange={(val) => updateSkill("seoCheckFinalAnalysis", val)}
            preview={
              steps.seoCheckFinalAnalysis.analysis ? (
                <ContentPreview content={steps.seoCheckFinalAnalysis.analysis} maxHeight={300} />
              ) : undefined
            }
          />

          <div className="flex justify-center">
            <div className={`vertical-connector ${steps.seoCheckFinalAnalysis.status === "completed" ? "completed" : ""}`}>
              <span className="arrow">↓</span>
            </div>
          </div>

          {/* Step 7: Publish to Shopify */}
          <StepCard
            stepNumber={7}
            title="Publish to Shopify"
            description="Publish the final optimized blog post as a draft article on your Shopify store via the Admin API."
            icon="🛍️"
            status={steps.publishShopify.status}
            onRun={runPublishShopify}
            disabled={steps.seoCheckFinalAnalysis.status !== "completed" || isAutoRunning}
            isAutoRunning={isAutoRunning}
            animationDelay={0.4}
            errorMessage={steps.publishShopify.error}
            techTags={getStepTechTags("publishShopify", selectedModel)}
            skillOptions={SKILL_OPTIONS.publishShopify}
            selectedSkillId={state.skills.publishShopify}
            onSkillChange={(val) => updateSkill("publishShopify", val)}
            preview={
              steps.publishShopify.message ? (
                <div className="content-preview" style={{ maxHeight: 200 }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[var(--accent-emerald)] text-lg">✓</span>
                    <span className="text-[var(--accent-emerald)] font-semibold text-sm">
                      {steps.publishShopify.message}
                    </span>
                  </div>
                  {steps.publishShopify.handle && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Handle: <code className="text-[var(--accent-cyan)]">{steps.publishShopify.handle}</code>
                    </p>
                  )}
                  {steps.publishShopify.articleId && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Article ID: <code className="text-[var(--accent-cyan)]">{steps.publishShopify.articleId}</code>
                    </p>
                  )}
                </div>
              ) : undefined
            }
          />
        </div>
      </main>

      {/* Floating Log Console */}
      <LogConsole logs={logs} />
    </div>
  );
}

