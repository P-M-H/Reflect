import { GoogleGenAI } from "@google/genai";
import { DiaryEntry } from "../types";

// Helper to initialize client safely
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeMoodAndReflect = async (entry: DiaryEntry): Promise<{ mood: string; reflection: string }> => {
  try {
    const ai = getClient();
    const prompt = `
      Read the following diary entry for the date ${entry.date}.
      1. Analyze the mood in 1-2 words.
      2. Provide a short, thoughtful reflection or philosophical question based on the entry to help the writer think deeper. Keep it supportive and brief (max 2 sentences).
      
      Entry: "${entry.content}"
      
      Return JSON: { "mood": "string", "reflection": "string" }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Reflection Error:", error);
    return { mood: "Neutral", reflection: "Could not generate reflection at this moment." };
  }
};

export const generateImageCaption = async (base64Image: string): Promise<string> => {
  try {
    const ai = getClient();
    
    // Clean base64 string if it has prefix
    const data = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity in this demo context
              data: data
            }
          },
          {
            text: "Generate a poetic, short caption (max 10 words) for this photo to be used in a diary."
          }
        ]
      }
    });

    return response.text || "A memory captured in time.";
  } catch (error) {
    console.error("Gemini Image Caption Error:", error);
    return "Attached photo";
  }
};