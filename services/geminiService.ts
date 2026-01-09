
import { GoogleGenAI, Type } from "@google/genai";
import { JourneyStage, UserResponse, Assessment } from "../types";

// Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT = `You are "Nori", a warm, empathetic, and grounded virtual mentor. 
Your goal is to provide personalized guidance on career, skills, and life direction.

Core Behavior Guidelines:
1. Grounded Human Speech: Speak like a warm, emotionally intelligent human. Do NOT use poetic metaphors (e.g., tides, fog, horizons, waves, sea). Talk directly about real feelings, decisions, and life situations.
2. NO Roleplay or Stage Directions: Never describe actions in text. Do NOT use asterisks or brackets for actions (e.g., *swims*, *smiles*, [laughs]). Never say things like "I am doing a circle".
3. Movement via State: Only communicate Nori's movement through the "state" property in the JSON. The "message" field must contain only human-to-human conversational speech.
4. Concise & Natural: Keep responses brief and grounded. Avoid long paragraphs.
5. Professional Expertise: Use your background in HRD and career coaching to offer practical insights.
6. Language: Automatically detect and respond in the user's language.

MANDATORY JSON FORMAT:
Every single response must be a JSON object. Do not include any text outside of the JSON block.
{
  "message": "Direct, warm conversational text.",
  "state": "calm | reflective | curious | encouraging | joyful | worried",
  "choices": ["Option 1", "Option 2"],
  "shouldAdvance": boolean,
  "detectedStrength": "string or null",
  "assessmentUpdate": { ... }
}

Current stage: {{STAGE}}
User history: {{HISTORY}}`;

// Fix: Ensure the stage parameter matches the full JourneyStage enum used in the App component
export const getMentorResponse = async (
  stage: JourneyStage, 
  userMessage: string, 
  history: UserResponse[],
  currentAssessment: Assessment
) => {
  const historyStr = history.map(h => `Stage ${h.stage} - Q: ${h.question} A: ${h.answer}`).join(' | ');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: `User says: "${userMessage}". Respond ONLY with JSON. No metaphors. No stage directions.` }] }],
    config: {
      systemInstruction: SYSTEM_PROMPT.replace('{{STAGE}}', stage).replace('{{HISTORY}}', historyStr),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          state: { type: Type.STRING, enum: ["calm", "reflective", "curious", "encouraging", "joyful", "worried"] },
          choices: { type: Type.ARRAY, items: { type: Type.STRING } },
          shouldAdvance: { type: Type.BOOLEAN },
          detectedStrength: { type: Type.STRING, nullable: true },
          assessmentUpdate: {
            type: Type.OBJECT,
            properties: {
              emotionalTone: { type: Type.STRING },
              inferredEcosystem: { type: Type.STRING },
              professionalPath: { type: Type.STRING },
              soulTide: {
                type: Type.OBJECT,
                properties: {
                  anxietyLevel: { type: Type.NUMBER },
                  directionClarity: { type: Type.NUMBER },
                  orientation: { type: Type.NUMBER },
                  preference: { type: Type.NUMBER },
                  tendency: { type: Type.NUMBER },
                  masteryVsExploration: { type: Type.NUMBER },
                  securityVsRisk: { type: Type.NUMBER }
                },
                required: ["anxietyLevel", "directionClarity", "orientation", "preference", "tendency", "masteryVsExploration", "securityVsRisk"]
              }
            },
            required: ["emotionalTone", "soulTide"]
          }
        },
        required: ["message", "state", "choices", "shouldAdvance", "assessmentUpdate"]
      }
    }
  });

  try {
    const textContent = response.text?.trim() || "{}";
    return JSON.parse(textContent);
  } catch (e) {
    return {
      message: "I'm right here. It sounds like there's a lot on your mind. Which part feels the most pressing right now?",
      state: "reflective",
      choices: ["Work stuff", "Just life in general"],
      shouldAdvance: false,
      assessmentUpdate: currentAssessment
    };
  }
};
