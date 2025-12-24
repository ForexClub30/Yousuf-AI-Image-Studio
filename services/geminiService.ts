
import { GoogleGenAI } from "@google/genai";
import { ImageConfig } from "../types";

export class GeminiService {
  private static ai: GoogleGenAI | null = null;

  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  static async generateImage(prompt: string, config: ImageConfig, referenceImage?: string): Promise<string> {
    const ai = this.getClient();
    
    const parts: any[] = [{ text: prompt }];
    
    if (referenceImage) {
      // Remove data:image/png;base64, prefix
      const base64Data = referenceImage.split(',')[1];
      const mimeType = referenceImage.split(';')[0].split(':')[1];
      
      parts.unshift({
        inlineData: {
          data: base64Data,
          mimeType: mimeType || 'image/png'
        }
      });
      
      parts.push({ text: "Use the uploaded image as a style and composition reference for this prompt." });
    }

    try {
      const response = await ai.models.generateContent({
        model: config.model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: config.aspectRatio,
            // Only gemini-3-pro-image-preview supports imageSize
            ...(config.model === 'gemini-3-pro-image-preview' ? { imageSize: config.imageSize } : {})
          }
        },
      });

      let imageUrl = "";
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageUrl) {
        throw new Error("No image data received from API");
      }

      return imageUrl;
    } catch (error: any) {
      console.error("Gemini Image Generation Error:", error);
      throw error;
    }
  }
}
