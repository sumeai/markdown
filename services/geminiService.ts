
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async processMarkdown(content: string, action: string): Promise<string> {
    const promptMap: Record<string, string> = {
      SUMMARIZE: "Summarize the following markdown content concisely while keeping key technical details. Provide the summary in Markdown format.",
      FIX_GRAMMAR: "Improve the grammar and flow of the following markdown text while maintaining its original meaning and markdown structure.",
      GENERATE_DIAGRAM: "Based on the text provided, generate a Mermaid.js diagram code block that visualizes the concepts. Return ONLY the markdown code block.",
      EXPLAIN: "Explain the complex parts of this technical documentation in a simplified manner at the end of the text. Return as a markdown section."
    };

    const prompt = `${promptMap[action] || "Analyze this content."}\n\nContent:\n${content}`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      return response.text || "No response generated.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Failed to process content with AI.");
    }
  }
}

export const geminiService = new GeminiService();
