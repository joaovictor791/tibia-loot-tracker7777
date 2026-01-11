import { GoogleGenAI, Type } from "@google/genai";
import { GEMINI_MODEL } from '../constants';
import { HuntSession } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const parseHuntLog = async (text: string): Promise<Partial<HuntSession>> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Parse the following Tibia Hunt Analyser text log into structured data. 
    The text might be in English, Portuguese, or Spanish. 
    Extract the numeric values for Loot, Supplies, Balance, XP Gain, etc.
    Convert any 'k' notation (e.g. 50k) to actual numbers (50000) if present, though usually logs are full numbers with commas.
    Return plain integers for monetary values.

    Input Log:
    ${text}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sessionDuration: { type: Type.STRING, description: "Duration of the hunt, e.g. 01:30h" },
          xpGain: { type: Type.INTEGER, description: "Total experience gained" },
          xpPerHour: { type: Type.INTEGER, description: "XP per hour" },
          loot: { type: Type.INTEGER, description: "Total loot value" },
          supplies: { type: Type.INTEGER, description: "Total supplies cost" },
          balance: { type: Type.INTEGER, description: "Final balance (profit/waste)" },
          damage: { type: Type.INTEGER, description: "Total damage dealt (optional)", nullable: true },
          healing: { type: Type.INTEGER, description: "Total healing done (optional)", nullable: true },
        },
        required: ["sessionDuration", "xpGain", "loot", "supplies", "balance"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Failed to parse the log. No response from AI.");
  }

  const parsedData = JSON.parse(response.text);

  return parsedData;
};

export const analyzeHunt = async (session: HuntSession): Promise<string> => {
   if (!process.env.API_KEY) return "AI Insights unavailable without API Key.";

   const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
   
   const prompt = `Analyze this Tibia hunt session briefly. 
   Stats: 
   Duration: ${session.sessionDuration}
   Loot: ${session.loot}
   Supplies: ${session.supplies}
   Balance: ${session.balance}
   XP Gain: ${session.xpGain}
   
   Give a 1-sentence comment on the efficiency (Profit vs Waste) in Portuguese.`;

   const response = await ai.models.generateContent({
     model: GEMINI_MODEL,
     contents: prompt,
   });

   return response.text || "No insights available.";
};
