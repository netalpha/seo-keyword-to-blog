import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const { jobId, stageName, content, settings, extension = "md" } = await req.json();
    if (!jobId) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 });
    }

    const outputDir = path.join(process.cwd(), "output", "jobs", jobId);
    
    // Create folders
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save content
    if (content) {
      const fileName = `${stageName}.${extension}`;
      fs.writeFileSync(path.join(outputDir, fileName), content, "utf-8");
    }

    // Save settings
    if (settings) {
      fs.writeFileSync(
        path.join(outputDir, "settings.json"),
        JSON.stringify(settings, null, 2),
        "utf-8"
      );
    }

    // Refresh index.md for navigation
    const files = fs.readdirSync(outputDir).filter(f => f !== "index.md" && f !== "settings.json").sort();
    
    let indexMd = `# Job: ${jobId}\n\n`;
    const settingsPath = path.join(outputDir, "settings.json");
    if (fs.existsSync(settingsPath)) {
      indexMd += `## Settings\n\`\`\`json\n${fs.readFileSync(settingsPath, "utf8")}\n\`\`\`\n\n`;
    }
    
    indexMd += `## Stages\n`;
    files.forEach(file => {
      indexMd += `- [${file}](./${file})\n`;
    });
    
    fs.writeFileSync(path.join(outputDir, "index.md"), indexMd, "utf-8");

    return NextResponse.json({ success: true, folder: outputDir });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
