import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { keyword, questions, model = "gemini-2.0-flash" } = await req.json();

    if (!keyword || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: "Keyword and questions are required" },
        { status: 400 }
      );
    }

    const questionList = questions
      .map((q: string, i: number) => `${i + 1}. ${q}`)
      .join("\n");

    const prompt = `You are an expert content writer specializing in health and medical topics. Write a comprehensive, SEO-optimized blog post of approximately 2000 words about "${keyword}".

The blog post should address the following top 10 questions asked by real people on Reddit:

${questionList}

Requirements:
- Title: Create a catchy, SEO-friendly title (H1)
- Include a meta description line at the top (under 160 chars)
- Structure with clear H2 headings for each major question/topic
- Use H3 subheadings where appropriate
- Include an engaging introduction (150-200 words)
- Include a comprehensive conclusion (100-150 words)
- Naturally include the keyword "${keyword}" in the title, first paragraph, at least 3 headings, and the conclusion
- Use bullet points and numbered lists where appropriate
- Write in an informative yet empathetic tone
- Include practical advice and actionable information
- Aim for approximately 2000 words total
- Format the entire output as Markdown

Write the complete blog post now:`;

    const result = await callAI(prompt, model, { temperature: 0.8, maxTokens: 8192 });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const blogContent = result.text;

    // Count words
    const wordCount = blogContent
      .split(/\s+/)
      .filter((w: string) => w.length > 0).length;

    return NextResponse.json({
      content: blogContent,
      wordCount,
      keyword,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `Failed to generate blog: ${message}` },
      { status: 500 }
    );
  }
}
