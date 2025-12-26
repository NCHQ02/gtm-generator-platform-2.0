import { GoogleGenAI } from "@google/genai";

/**
 * Initializes the Gemini API client.
 * Relies on process.env.API_KEY being injected by the environment.
 */
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * A basic function to test the connection to Gemini.
 * It uses the 'gemini-3-flash-preview' model for a quick text response.
 */
export const testGeminiConnection = async (): Promise<string> => {
  try {
    const ai = getClient();
    const model = 'gemini-3-flash-preview';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: "Say 'Hello! The system is operational.' in a friendly way.",
    });

    return response.text || "No response text received.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to connect to Gemini API");
  }
};
