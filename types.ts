
export enum JourneyStage {
  CHECK_IN = '1. Emotional Check-in',
  IDENTITY = '2. Identity & Values',
  STRENGTHS = '3. Strengths & Skills',
  PATHS = '4. Career & Life Paths',
  STEPS = '5. Gentle Next Steps',
  JOURNAL = 'The Journey Journal'
}

export interface UserResponse {
  stage: JourneyStage;
  question: string;
  answer: string;
}

export interface SoulTide {
  anxietyLevel: number;
  directionClarity: number;
  orientation: number; // 0 (People) -> 10 (Tasks/Systems)
  preference: number;  // 0 (Structure) -> 10 (Flexibility/Autonomy)
  tendency: number;    // 0 (Stability) -> 10 (Exploration/Innovation)
  masteryVsExploration: number; // 0 (Deep Mastery) -> 10 (Wide Exploration)
  securityVsRisk: number;       // 0 (High Security) -> 10 (High Risk)
}

export interface Assessment {
  emotionalTone: string;
  workStyle: 'Structure' | 'Flexibility' | 'Neutral';
  focusArea: 'People' | 'Tasks' | 'Balance';
  riskProfile: 'Safe Harbor' | 'Open Sea' | 'Coastal';
  soulTide: SoulTide;
  inferredEcosystem?: string;
  professionalPath?: string;
}

export interface AppState {
  currentStage: JourneyStage;
  responses: UserResponse[];
  dialogueHistory: { text: string; sender: 'mentor' | 'user' }[];
  isTyping: boolean;
  discoveredStrengths: string[];
  discoveredGoals: string[];
  assessment: Assessment;
}
