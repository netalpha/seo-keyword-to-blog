import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { content, keyword, model = "gemini-2.0-flash" } = await req.json();

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert SEO analyst and content optimizer. Analyze the following blog post and provide:

1. An SEO score from 0-100. **YOU MUST CALCULATE THIS MATHEMATICALLY:**
   - Base Score: 50
   - Add +10 if the exact keyword ("${keyword}") appears in the main title/H1.
   - Add +10 if the exact keyword appears in at least one H2.
   - Add +10 if there is a Meta Description at the top.
   - Add +10 if the keyword density is between 0.5% and 2.5% (approx 2 to 10 mentions per 500 words).
   - Add +10 if the word count is over 800 words.
2. A detailed analysis including:
   - Identify which of the 5 criteria above passed or failed.
   - Exact Keyword count.
   - Meta description assessment.
   - Heading structure analysis.
   - Key weaknesses needed to fix (be explicit if density is too low or H2 is missing the keyword).

Format your response EXACTLY as follows (use these exact markers):

---SEO_SCORE---
[number 0-100]
---ANALYSIS---
[your detailed analysis in markdown format with bullet points]

Here is the blog post to analyze:

${content}`;

    const result = await callAI(prompt, model, { temperature: 0.4, maxTokens: 8192 });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const responseText = result.text;

    // Parse the structured response
    let seoScore = 0;
    let analysis = "";
    let optimizedContent = content;

    const scoreMatch = responseText.match(
      /---SEO_SCORE---\s*([\s\S]*?)---ANALYSIS---/
    );
    const analysisMatch = responseText.match(
      /---ANALYSIS---\s*([\s\S]*?)$/
    );

    if (scoreMatch) {
      seoScore = parseInt(scoreMatch[1].trim(), 10) || 0;
    }
    if (analysisMatch) {
      analysis = analysisMatch[1].trim();
    }

    const wordCount = content // Use original content word count since we don't modify it here
      .split(/\s+/)
      .filter((w: string) => w.length > 0).length;

    return NextResponse.json({
      seoScore,
      analysis,
      optimizedContent: content, // Pass through original content
      wordCount,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `SEO check failed: ${message}` },
      { status: 500 }
    );
  }
}
