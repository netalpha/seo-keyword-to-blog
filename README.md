# SEO Keyword → Blog

An advanced 7-step automated content pipeline that transforms any target keyword into a high-quality, humanized, and SEO-polished blog post.

## Features
- **Reddit Research**: Fetches real human questions via Reddit API.
- **AI Content Generation**: Generates comprehensive drafts (2000+ words).
- **De-Humanizer**: Rewrites AI drafts into an engaging, conversational human tone.
- **SEO Surgical Polish**: Performs non-destructive edits to inject keywords without ruining tone.
- **Deterministic SEO Grading**: Mathematical scoring (Base 50 + points for H1, H2, Meta, and Density).
- **Stage Persistance**: Automatically saves results for each stage in `output/jobs/` folders for navigation.
- **Copy Tools**: Support for "Copy Markdown" and "Copy HTML" directly from the UI.

## Getting Started

1. **Configure Environment**: 
   - Copy `.env.example` to `.env.local`.
   - Add your `GEMINI_API_KEY`, `KIMI_API_KEY`, and `SHOPIFY` credentials.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```

4. **Develop & Publish**:
   Enter your keyword, select your model (Kimi/Gemini), and click **Run All**. Check the `output/jobs/` folder for artifacts.
