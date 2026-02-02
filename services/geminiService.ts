
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { FileData } from "../types";

const API_KEY = process.env.API_KEY;

export const queryDocument = async (file: FileData, query: string): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Prepare parts for multi-modal query
  const parts = [
    {
      inlineData: {
        mimeType: file.mimeType,
        data: file.base64,
      },
    },
    {
      text: `Context from document: Please analyze the provided document and answer the following question based on its content. If the answer is not in the document, state that.
      
      Question: ${query}`
    }
  ];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
    });

    return response.text || "I couldn't generate a response for this query.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to process document. Please try again.");
  }
};
