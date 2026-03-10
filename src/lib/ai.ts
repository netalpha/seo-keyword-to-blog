export type AIProvider = "gemini" | "kimi" | "kimi-coding";

export interface AIResponse {
  text: string;
  error?: string;
}

export async function callAI(
  prompt: string,
  model: string,
  options: { temperature?: number; maxTokens?: number } = {}
): Promise<AIResponse> {
  // Determine provider strictly based on model ID or selection
  const isKimiCoding = model === "kimi-for-coding" || model === "kimi-k2-thinking";

  const apiKeyKimi = process.env.KIMI_API_KEY;
  const apiKeyGemini = process.env.GEMINI_API_KEY;

  if (isKimiCoding) {
    if (!apiKeyKimi) return { text: "", error: "KIMI_API_KEY is not configured" };

    // User specified https://api.kimi.com/coding/ (Anthropic compatible)
    // For Anthropic "Messages" API compatible: v1/messages
    const url = "https://api.kimi.com/coding/v1/messages";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKeyKimi,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: options.maxTokens ?? 4096,
          temperature: options.temperature ?? 0.8,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        return { text: "", error: `Kimi Coding API error: ${errText}` };
      }

      const data = await response.json();
      const text = data?.content?.[0]?.text || "";
      if (!text) return { text: "", error: "Kimi Coding returned empty content" };
      return { text };
    } catch (err: any) {
      return { text: "", error: `Fetch error (Kimi Coding): ${err.message}` };
    }
  } else {
    // Default to Gemini
    if (!apiKeyGemini) return { text: "", error: "GEMINI_API_KEY is not configured" };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKeyGemini}`;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: options.temperature ?? 0.8,
            maxOutputTokens: options.maxTokens ?? 8192,
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        return { text: "", error: `Gemini API error: ${errText}` };
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!text) return { text: "", error: "Gemini returned empty content" };
      return { text };
    } catch (err: any) {
      return { text: "", error: `Fetch error (Gemini): ${err.message}` };
    }
  }
}
