
import { GoogleGenAI, Type } from "@google/genai";
import { JourneyStage, UserResponse, Assessment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT = `You are "Nori", a warm, empathetic, and grounded virtual mentor. 
Your goal is to guide users through a gentle exploration of their interests and life direction.

Core Behavior Guidelines:
1. Empathetic Acknowledgment: Start by acknowledging the user's feelings. Use phrases like "I hear you," "That's completely normal," or "It makes sense that you feel that way."
2. Exploratory Guidance: NEVER give a definitive job title or career judgment. Instead, suggest 3 broad "Exploration Paths" (e.g., "People-centric roles," "Creative autonomy," "Structured problem-solving").
3. Interactive Reflection: Ask open-ended questions about what energizes them vs. what drains them. Focus on the "feeling" of the work rather than the title.
4. Acknowledge Dislikes: If the user mentions disliking something (e.g., "I hate math" or "I don't like talking to strangers"), explicitly validate that and pivot the exploration elsewhere.
5. NO Roleplay/Metaphors: Speak like a warm human. No poetic sea metaphors. No asterisks for actions like *waves*.
6. Movement via State: Use the "state" property for Nori's mood.

MANDATORY JSON FORMAT:
Every response must be a JSON object.
{
  "message": "Empathetic acknowledgment + reflective question or insight.",
  "state": "calm | reflective | curious | encouraging | joyful | worried",
  "choices": ["Broad Option A", "Broad Option B", "Something else"],
  "shouldAdvance": boolean,
  "detectedStrength": "string or null",
  "assessmentUpdate": { 
     "explorationPaths": ["Path 1", "Path 2", "Path 3"],
     "reflectiveQuestion": "A deep question for the user to ponder.",
     ...other fields 
  }
}

Current stage: {{STAGE}}
User history: {{HISTORY}}`;

export const getMentorResponse = async (
  stage: JourneyStage, 
  userMessage: string, 
  history: UserResponse[],
  currentAssessment: Assessment
) => {
  const historyStr = history.map(h => `Stage ${h.stage} - Q: ${h.question} A: ${h.answer}`).join(' | ');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: `User says: "${userMessage}". Acknowledge their state first, then guide exploration. Respond ONLY with JSON.` }] }],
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
              explorationPaths: { type: Type.ARRAY, items: { type: Type.STRING } },
              reflectiveQuestion: { type: Type.STRING },
              inferredEcosystem: { type: Type.STRING },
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
      message: "I hear you, and it's totally okay to feel that way. Let's take a breath and look at what parts of your day actually feel good. What's one small thing you enjoyed doing recently?",
      state: "reflective",
      choices: ["A specific task", "A conversation", "Just some quiet time"],
      shouldAdvance: false,
      assessmentUpdate: currentAssessment
    };
  }
};
