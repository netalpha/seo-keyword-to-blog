import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { keyword, skillId = "custom/reddit-json-api" } = await req.json();
    if (!keyword) {
      return NextResponse.json(
        { error: "Keyword is required" },
        { status: 400 }
      );
    }

    const query = encodeURIComponent(`${keyword} self:yes`);
    let sortType = "relevance";
    if (skillId.includes("reddapi")) sortType = "hot";
    else if (skillId.includes("reddit-post")) sortType = "top";
    
    const url = `https://www.reddit.com/search.json?q=${query}&sort=${sortType}&t=all&limit=25&type=link`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "RedditBlogBot/1.0",
      },
    });

    if (!response.ok) {
      throw new Error(`Reddit API returned ${response.status}`);
    }

    const data = await response.json();
    const posts = data?.data?.children || [];

    // Filter for question-like posts and extract titles
    const questions: string[] = [];
    
    // Custom label to verify the visual change based on the selected skill module
    const skillPrefix = skillId.startsWith("external/") 
      ? `[${skillId.split("/")[1]}] ` 
      : "";

    for (const post of posts) {
      const title: string = skillPrefix + (post.data.title || "");
      const selftext: string = post.data.selftext || "";
      const score: number = post.data.score || 0;
      const numComments: number = post.data.num_comments || 0;

      // Prefer posts that are questions or have good engagement
      if (
        title.includes("?") ||
        title.toLowerCase().startsWith("how") ||
        title.toLowerCase().startsWith("what") ||
        title.toLowerCase().startsWith("why") ||
        title.toLowerCase().startsWith("does") ||
        title.toLowerCase().startsWith("can") ||
        title.toLowerCase().startsWith("is ") ||
        title.toLowerCase().startsWith("has ") ||
        title.toLowerCase().startsWith("anyone") ||
        numComments > 5
      ) {
        questions.push(title);
      }

      if (questions.length >= 10) break;
    }

    // If we didn't get 10 questions, fill with remaining high-engagement posts
    if (questions.length < 10) {
      for (const post of posts) {
        const title: string = skillPrefix + (post.data.title || "");
        if (!questions.includes(title)) {
          questions.push(title);
        }
        if (questions.length >= 10) break;
      }
    }

    return NextResponse.json({
      keyword,
      questions: questions.slice(0, 10),
      totalFound: posts.length,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `Failed to fetch Reddit data: ${message}` },
      { status: 500 }
    );
  }
}
