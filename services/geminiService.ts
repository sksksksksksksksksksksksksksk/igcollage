
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async getBookRecommendations(interest: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I am interested in: ${interest}. Suggest 3 real books with a short explanation of why they fit my interest.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                author: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ['title', 'author', 'reason']
            }
          }
        }
      });
      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Gemini Error:", error);
      return [];
    }
  }

  async summarizeBook(bookName: string, author: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Give me a very short 2-sentence captivating summary of the book "${bookName}" by ${author}.`,
      });
      return response.text;
    } catch (error) {
      return "Unable to fetch summary at this time.";
    }
  }
}

export const geminiService = new GeminiService();
