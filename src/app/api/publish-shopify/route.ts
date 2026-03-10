import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { title, content, metaDescription } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const shopDomain = process.env.SHOPIFY_STORE_DOMAIN;
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

    if (!shopDomain || !accessToken) {
      return NextResponse.json(
        {
          error:
            "SHOPIFY_STORE_DOMAIN and SHOPIFY_ACCESS_TOKEN must be configured in .env.local",
        },
        { status: 500 }
      );
    }

    // Convert markdown to simple HTML
    const htmlContent = markdownToHtml(content);

    // First, get the blog ID
    const blogsUrl = `https://${shopDomain}/admin/api/2024-01/blogs.json`;
    const blogsResponse = await fetch(blogsUrl, {
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": accessToken,
      },
    });

    if (!blogsResponse.ok) {
      throw new Error(`Failed to fetch blogs: ${await blogsResponse.text()}`);
    }

    const blogsData = await blogsResponse.json();
    const blogs = blogsData?.blogs || [];
    if (blogs.length === 0) {
      throw new Error("No blogs found in the Shopify store");
    }

    const blogId = blogs[0].id;

    // Create the article
    const articleUrl = `https://${shopDomain}/admin/api/2024-01/blogs/${blogId}/articles.json`;
    interface ShopifyArticle {
      title: string;
      body_html: string;
      author: string;
      published: boolean;
      metafields?: Array<{
        namespace: string;
        key: string;
        value: string;
        type: string;
      }>;
    }
    const articlePayload: { article: ShopifyArticle } = {
      article: {
        title,
        body_html: htmlContent,
        author: "AI Blog Publisher",
        published: false, // Draft by default for safety
      },
    };

    if (metaDescription) {
      articlePayload.article.metafields = [
        {
          namespace: "global",
          key: "description_tag",
          value: metaDescription,
          type: "string",
        },
      ];
    }

    const articleResponse = await fetch(articleUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": accessToken,
      },
      body: JSON.stringify(articlePayload),
    });

    if (!articleResponse.ok) {
      throw new Error(
        `Failed to create article: ${await articleResponse.text()}`
      );
    }

    const articleData = await articleResponse.json();

    return NextResponse.json({
      success: true,
      articleId: articleData.article.id,
      handle: articleData.article.handle,
      status: "draft",
      message: `Article published as draft to blog "${blogs[0].title}"`,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { error: `Shopify publish failed: ${message}` },
      { status: 500 }
    );
  }
}

function markdownToHtml(md: string): string {
  let html = md;
  // Headers
  html = html.replace(/^### (.*$)/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*$)/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gm, "<h1>$1</h1>");
  // Bold and italic
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  // Unordered lists
  html = html.replace(/^\s*[-*]\s+(.*$)/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>");
  // Numbered lists
  html = html.replace(/^\s*\d+\.\s+(.*$)/gm, "<li>$1</li>");
  // Horizontal rules
  html = html.replace(/^---$/gm, "<hr>");
  // Paragraphs
  html = html.replace(/^(?!<[hulo]|<li|<hr)(.*$)/gm, (match) => {
    return match.trim() ? `<p>${match}</p>` : "";
  });
  // Line breaks
  html = html.replace(/\n\n+/g, "\n");
  return html;
}
