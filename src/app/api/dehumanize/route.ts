import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { content, model = "gemini-2.0-flash" } = await req.json();

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const prompt = `You are a world-class professional editor and ghostwriter. Your task is to rewrite the following blog post to make it sound completely natural, human, and engaging — as if written by an experienced, empathetic human writer who truly cares about the reader.

Key guidelines for the rewrite:
- Vary sentence structure: mix short punchy sentences with longer flowing ones
- Use natural transitions and conversational connectors
- Add subtle personal touches, rhetorical questions, and relatable observations
- Use contractions naturally (don't instead of do not, it's instead of it is)
- Avoid repetitive sentence patterns (don't start multiple sentences the same way)
- Include natural imperfections: occasional colloquialisms, parenthetical asides
- Maintain the same factual accuracy and information
- Keep the same overall structure (headings, sections)
- Preserve SEO elements (keyword placement in title, headings, intro, conclusion)
- Maintain approximately the same word count (~2000 words)
- The tone should be warm, knowledgeable, and empathetic — like talking to a trusted friend who happens to be an expert
- DO NOT add any notes, commentary, or meta-text about your rewriting process

Return ONLY the rewritten blog post in markdown format. No preamble, no explanation:

${content}`;

    const result = await callAI(prompt, model, { temperature: 0.9, maxTokens: 8192 });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const rewrittenContent = result.text;

    const wordCount = rewrittenContent
      .split(/\s+/)
      .filter((w: string) => w.length > 0).length;

    return NextResponse.json({
      content: rewrittenContent,
      wordCount,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `De-humanize failed: ${message}` },
      { status: 500 }
    );
  }
}
