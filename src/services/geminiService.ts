import { GoogleGenAI, ThinkingLevel, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PortfolioResult {
  html: string;
}

export async function* generatePortfolioContentStream(userData: {
  name: string;
  role: string;
  skills: string;
  projects: string;
  goal: string;
  imageUrl?: string;
  storyDescription?: string;
  storyImageUrl?: string;
  theme?: string;
}) {
  const prompt = `
Generate a minimalist, high-end HTML portfolio.

USER: ${userData.name} (${userData.role})
SKILLS: ${userData.skills}
PROJECTS: ${userData.projects}
GOAL: ${userData.goal}
STORY: ${userData.storyDescription}
THEME: ${userData.theme}

IMAGES:
- Profile: "${userData.imageUrl || ''}"
- Story: "${userData.storyImageUrl || ''}"

SPECS:
- Tailwind CSS.
- Sections: Nav, Hero, About, Skills, Projects, Story, Contact.
- Minimal code, maximum impact.

Return ONLY <!DOCTYPE html>.
`;

  const result = await ai.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    }
  });

  let fullText = "";
  for await (const chunk of result) {
    const text = (chunk as GenerateContentResponse).text || "";
    fullText += text;
    
    // Clean markdown if it appears in chunks
    let cleaned = fullText.trim();
    if (cleaned.startsWith("```html")) {
      cleaned = cleaned.replace(/^```html/, "").replace(/```$/, "");
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```/, "").replace(/```$/, "");
    }
    
    yield cleaned;
  }
}

// Keep the original for backward compatibility if needed, but we'll use the stream
export async function generatePortfolioContent(userData: any): Promise<PortfolioResult> {
  const stream = generatePortfolioContentStream(userData);
  let finalHtml = "";
  for await (const chunk of stream) {
    finalHtml = chunk;
  }
  return { html: finalHtml };
}
