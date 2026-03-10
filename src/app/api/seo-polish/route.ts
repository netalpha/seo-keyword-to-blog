import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { content, analysis, keyword, model = "gemini-2.0-flash", skillId } = await req.json();

    if (!content || !analysis) {
      return NextResponse.json(
        { error: "Content and analysis report are required" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert SEO surgical editor. Your job is to take an engaging, humanized blog post and perform surgical SEO edits based on a provided SEO analysis report.

CRITICAL DIRECTIVE 1: YOU MUST FIX EVERY WEAKNESS IDENTIFIED IN THE SEO REPORT. If the report says the keyword density is too low, you MUST inject the target keyword ("${keyword}") more times. If the report says headings are missing the keyword, you MUST rewrite the headings to include it.

CRITICAL DIRECTIVE 2: YOU MUST PRESERVE THE HUMAN TONE. Do not rewrite entire paragraphs. Do not lose the engaging, conversational voice. 

How to execute this:
1. Scan the SEO Report for "WEAKNESSES" or "Missing" elements.
2. Go into the Original Content and SURGICALLY swap generic words with the keyword ("${keyword}") to increase the density to the recommended amount.
3. Modify H2 and H3 headings to explicitly include the keyword if they don't already.
4. Ensure a Meta Description exists at the very top.

Here is the SEO Analysis Report you MUST satisfy:
${analysis}

---

Here is the Original Humanized Content you must surgically edit:
${content}

---

Reply ONLY with the final surgically optimized markdown content. Do not include any explanations.`;

    const result = await callAI(prompt, model, { temperature: 0.3, maxTokens: 8192 });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const optimizedContent = result.text.trim();
    
    // Count words
    const wordCount = optimizedContent
      .split(/\s+/)
      .filter((w: string) => w.length > 0).length;

    return NextResponse.json({
      content: optimizedContent,
      wordCount,
      keyword,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `Failed to apply SEO polish: ${message}` },
      { status: 500 }
    );
  }
}
