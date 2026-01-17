
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const editImageWithAI = async (
  base64Image: string,
  prompt: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please configure your environment.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Remove the data:image/png;base64, prefix if it exists
  const base64Data = base64Image.split(',')[1] || base64Image;
  const mimeType = base64Image.split(';')[0].split(':')[1] || 'image/png';

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image part
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Output = part.inlineData.data;
          return `data:image/png;base64,${base64Output}`;
        }
      }
    }

    throw new Error("No image was returned from the AI model.");
  } catch (error: any) {
    console.error("AI Edit Error:", error);
    throw new Error(error.message || "Failed to edit image. Please try again.");
  }
};
