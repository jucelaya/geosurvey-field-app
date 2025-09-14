
import { GoogleGenAI } from "@google/genai";
import { PhotoNote } from "../types";

// IMPORTANT: This service assumes that the API key is set in the environment.
// Do not add any UI or code to handle the API key itself.
const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;
if (API_KEY) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
}

export const summarizeTripWithGemini = async (photoNotes: PhotoNote[]): Promise<string> => {
  if (!ai) {
    console.warn("Gemini API key not configured. Returning placeholder summary.");
    return "This is a placeholder summary. Configure the Gemini API key to enable AI-powered summaries.";
  }

  if (photoNotes.length === 0) {
    return "No photos were taken during this trip, so no summary can be generated.";
  }

  const observations = photoNotes.map(note => {
    return `- Issue: ${note.fields_custom.incidencia || 'Unspecified'}, Severity: ${note.fields_custom.severidad}, Comment: ${note.fields_custom.comentario || 'None'}`;
  }).join('\n');

  const prompt = `
    You are an expert civil engineer analyzing a field survey report. 
    Based on the following list of observations from a road inspection, generate a concise, professional summary.
    The summary should highlight the most critical issues, identify any recurring patterns, and suggest potential areas of concern.
    Do not just list the issues; synthesize them into a coherent overview.

    Observations:
    ${observations}

    Summary:
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    // Use the .text property to get the string output
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return `An error occurred while generating the AI summary. Please check your API key and connection.`;
  }
};
