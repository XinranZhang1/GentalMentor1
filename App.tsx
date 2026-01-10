import React, { useState, useEffect, useRef, useMemo } from 'react';
import { JourneyStage, AppState, Assessment, UserResponse } from './types';
import { MentorAvatar } from './components/MentorAvatar';
import { DialogueBubble } from './components/DialogueBubble';
import { getMentorResponse } from './services/geminiService';

const STAGES_ORDER = [
  JourneyStage.CHECK_IN,
  JourneyStage.IDENTITY,
  JourneyStage.STRENGTHS,
  JourneyStage.PATHS,
  JourneyStage.STEPS,
  JourneyStage.JOURNAL
];

const INITIAL_ASSESSMENT: Assessment = {
  emotionalTone: 'Neutral',
  workStyle: 'Neutral',
  focusArea: 'Balance',
  riskProfile: 'Coastal',
  soulTide: {
    anxietyLevel: 5,
    directionClarity: 3,
    orientation: 5,
    preference: 5,
    tendency: 5,
    masteryVsExploration: 5,
    securityVsRisk: 3
  }
};

const SoulTideProfile: React.FC<{ assessment: Assessment, strengths: string[], history: UserResponse[] }> = ({ assessment, strengths, history }) => {
  const tide = assessment.soulTide;
  const ecosystem = assessment.inferredEcosystem || "Collaborative Workplaces";
  const professionalPath = assessment.professionalPath || "Professional Discovery";

  const gentleStep = useMemo(() => {
    if (tide.anxietyLevel > 7) return "Spend 10 minutes today doing something strictly for rest, no screens involved.";
    if (tide.tendency > 7) return "Look up one person in a field you're curious about and read one interview with them.";
    if (tide.orientation < 4) return "Send a quick thank-you note to a colleague or friend who helped you recently.";
    return "Write down one specific project or task you finished this week that you're proud of.";
  }, [tide]);

  return (
    <div className="w-full max-w-lg bg-[#a0e7e5] rounded-[10px] p-6 shadow-2xl border border-white/40 animate-card flex flex-col max-h-[90vh] overflow-y-auto relative z-10">
      {/* 海浪背景 */}
      <img src="/waves.svg" alt="Waves" className="absolute top-0 left-0 w-full h-full object-cover opacity-30 pointer-events-none z-0" />
      <div className="space-y-6 relative z-10">
        {/* 海豹头像 */}
        <div className="relative w-24 h-24 mx-auto mb-4">
          <img src="/seal.svg" alt="Nori Seal" className="w-full h-full object-contain animate-bounce-slow" />
        </div>

        <div className="bg-white/80 p-6 rounded-[10px] border border-white/50 shadow-sm">
          <span className="text-[10px] font-black tracking-widest text-[#0a3d62] uppercase mb-4 block">Reflection</span>
          <div className="text-sm text-slate-700 space-y-3 leading-relaxed">
            <p>Hi friend,</p>
            <p>{tide.anxietyLevel > 6 ? "It sounds like things have been heavy, but your resilience is clear." : "You're in a great spot with solid momentum."}</p>
            <p>You seem naturally suited for <span className="text-[#0a3d62] font-bold">{professionalPath}</span> in <span className="text-[#0a3d62] font-bold">{ecosystem}</span>.</p>
          </div>
        </div>

        <div className="bg-[#0a3d62] text-white p-6 rounded-[10px] shadow-lg">
          <h3 className="text-xl font-bold">{professionalPath}</h3>
          <p className="text-cyan-300 text-xs font-bold uppercase mt-1">{ecosystem}</p>
        </div>

        <div className="bg-white/50 p-6 rounded-[10px] border border-white/40">
          <span className="text-[9px] font-bold text-[#0a3d62] uppercase tracking-widest">A Gentle Step</span>
          <p className="text-sm font-medium text-slate-900 mt-2">{gentleStep}</p>
        </div>

        <button onClick={() => window.location.reload()} className="w-full py-4 bg-[#0a3d62] text-white font-bold rounded-[10px] uppercase tracking-widest text-xs hover:bg-[#002b5b] transition-all">New Journey</button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentStage: JourneyStage.CHECK_IN,
    responses: [],
    dialogueHistory: [{ text: "Hi, I'm Nori. I'm here to help you navigate some of the things you're working through. How are you feeling today?", sender: 'mentor' }],
    isTyping: false,
    discoveredStrengths: [],
    discoveredGoals: [],
    assessment: INITIAL_ASSESSMENT
  });

  const [noriState, setNoriState] = useState<'calm' | 'curious' | 'encouraging' | 'reflective' | 'worried' | 'joyful'>('calm');
  const [currentChoices, setCurrentChoices] = useState<string[]>(["A bit overwhelmed", "Doing okay", "Looking for direction", "I'm feeling positive"]);
  const [textInput, setTextInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.dialogueHistory, state.isTyping]);

  const handleInteraction = async (message: string) => {
    if (state.currentStage === JourneyStage.JOURNAL || !message.trim()) return;

    const updatedHistory = [...state.dialogueHistory, { text: message, sender: 'user' as const }];
    setState(prev => ({ ...prev, dialogueHistory: updatedHistory, isTyping: true }));
    setCurrentChoices([]);
    setTextInput("");
    setNoriState('reflective');

    try {
      const aiResponse = await getMentorResponse(state.currentStage as JourneyStage, message, state.responses, state.assessment);
      
      let nextStage = state.currentStage;
      if (aiResponse.shouldAdvance) {
        const currentIndex = STAGES_ORDER.indexOf(state.currentStage);
        if (currentIndex < STAGES_ORDER.length - 1) nextStage = STAGES_ORDER[currentIndex + 1];
      }

      setNoriState(aiResponse.state || 'calm');
      setState(prev => ({
        ...prev,
        currentStage: nextStage,
        assessment: { ...prev.assessment, ...aiResponse.assessmentUpdate },
        discoveredStrengths: aiResponse.detectedStrength ? [...new Set([...prev.discoveredStrengths, aiResponse.detectedStrength])] : prev.discoveredStrengths,
        responses: [...prev.responses, { stage: prev.currentStage, question: prev.dialogueHistory[prev.dialogueHistory.length - 1].text, answer: message }],
        dialogueHistory: [...updatedHistory, { text: aiResponse.message, sender: 'mentor' }],
        isTyping: false
      }));
      setCurrentChoices(aiResponse.choices || []);
    } catch (error) {
      setNoriState('calm');
      setState(prev => ({ ...prev, isTyping: false }));
    }
  };

  if (state.currentStage === JourneyStage.JOURNAL) {
    return <SoulTideProfile assessment={state.assessment} strengths={state.discoveredStrengths} history={state.responses} />;
  }

  return (
    <div className="w-full max-w-lg bg-[#a0e7e5] rounded-[10px] shadow-2xl border border-white/40 flex flex-col h-[85vh] overflow-hidden relative z-10">
      {/* 海浪背景 */}
      <img src="/waves.svg" alt="Waves" className="absolute top-0 left-0 w-full h-full object-cover opacity-30 pointer-events-none z-0" />
      
      {/* Header / Progress */}
      <div className="px-6 pt-6 pb-2 flex items-center justify-between relative z-10">
         <span className="text-[10px] font-black text-[#0a3d62] uppercase tracking-widest">{state.currentStage}</span>
         <div className="flex gap-1.5">
           {STAGES_ORDER.slice(0, 5).map((_, i) => (
             <div key={i} className={`h-1 rounded-full transition-all duration-500 ${STAGES_ORDER.indexOf(state.currentStage) >= i ? 'w-4 bg-[#0a3d62]' : 'w-2 bg-[#0a3d62]/20'}`} />
           ))}
         </div>
      </div>

      {/* Mentor Avatar */}
      <MentorAvatar isTyping={state.isTyping} state={noriState} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pb-4 custom-scroll space-y-4 relative z-10">
        {state.dialogueHistory.map((chat, idx) => (
          <DialogueBubble key={idx} text={chat.text} sender={chat.sender} />
        ))}
        {state.isTyping && (
          <div className="flex justify-start mb-4">
            <div className="bg-white/80 p-4 rounded-2xl rounded-bl-none animate-pulse text-xs text-slate-400">Nori is thinking...</div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="px-6 py-6 bg-white/30 border-t border-white/20 relative z-10">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {currentChoices.map((choice, idx) => (
              <button 
                key={idx} 
                onClick={() => handleInteraction(choice)} 
                className="px-3 py-1.5 bg-white/90 hover:bg-[#0a3d62] hover:text-white text-[#0a3d62] text-[11px] font-bold rounded-lg border border-[#0a3d62]/20 transition-all shadow-sm"
              >
                {choice}
              </button>
            ))}
          </div>
          <div className="relative">
            <input 
              type="text" 
              value={textInput} 
              onChange={(e) => setTextInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleInteraction(textInput)} 
              disabled={state.isTyping} 
              placeholder="Share with Nori..." 
              className="w-full px-5 py-3.5 bg-white rounded-[10px] text-[16px] text-[#002b5b] font-medium shadow-inner outline-none focus:ring-2 focus:ring-[#0a3d62]/50 placeholder:text-slate-400" 
            />
            <button 
              onClick={() => handleInteraction(textInput)} 
              disabled={state.isTyping || !textInput.trim()} 
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#0a3d62] hover:scale-110 disabled:opacity-30 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
