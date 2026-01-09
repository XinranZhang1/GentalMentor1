
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { JourneyStage, AppState, Assessment, UserResponse, SoulTide } from './types';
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

const EMOTION_COLORS: Record<string, string> = {
  "I feel overwhelmed": "from-red-50 via-rose-50 to-white",
  "我感到不知所措": "from-red-50 via-rose-50 to-white",
  "I feel lost or unsure": "from-purple-50 via-indigo-50 to-white",
  "我感到迷茫或不确定": "from-purple-50 via-indigo-50 to-white",
  "I feel okay, just tired": "from-blue-50 via-slate-50 to-white",
  "我还好，只是累了": "from-blue-50 via-sky-50 to-white",
  "default": "from-blue-50 via-sky-50 to-white"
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
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 animate-card bg-gradient-to-br from-slate-50 via-blue-50 to-white overflow-y-auto">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start py-10">
        <div className="lg:col-span-5 bg-white rounded-[3rem] p-10 md:p-14 border border-blue-100 shadow-xl flex flex-col relative">
          <div className="absolute top-10 right-10 opacity-10 scale-75">
            <MentorAvatar state="joyful" />
          </div>
          <span className="text-[11px] font-black tracking-[0.3em] text-blue-400 uppercase mb-8">Reflection / 个人回顾</span>
          <div className="prose prose-slate prose-sm text-slate-600 space-y-4 font-medium leading-relaxed">
            <p>Hi there / 朋友，你好,</p>
            <p>{tide.anxietyLevel > 6 ? "It sounds like things have been a bit heavy lately, but you're showing a lot of resilience in how you approach your challenges." : "You seem to be in a solid place with a good sense of where you want to head next."}</p>
            <p>Based on our talk, you seem naturally suited for <span className="text-blue-600 font-bold">{professionalPath}</span>, particularly in environments described as <span className="text-blue-500 font-bold">{ecosystem}</span>.</p>
            <p>I noticed your strengths in <span className="text-blue-500 font-bold">{strengths.slice(0, 2).join(' and ') || 'clear communication'}</span> stand out. These will be key as you move forward.</p>
            <p className="font-bold text-slate-800 pt-4">"Progress isn't always a straight line, but every small decision counts."</p>
            <p className="pt-4 text-blue-400 font-bold">— Nori</p>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
            <span className="text-[10px] font-black tracking-widest text-blue-300 uppercase italic">Career Focus / 职业焦点</span>
            <h3 className="text-3xl font-black mt-2 mb-2">{professionalPath}</h3>
            <p className="text-blue-400 font-bold text-sm mb-6 uppercase tracking-wider">{ecosystem}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-xs text-blue-100/70">{tide.orientation > 6 ? 'You likely thrive in structured roles where efficiency and systems matter most.' : 'You seem to value roles where human connection and teamwork are the priority.'}</p>
              </div>
              <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-xs text-blue-100/70">Right now, {tide.masteryVsExploration > 5 ? 'experimenting with new skills' : 'deepening your current expertise'} might be your best move.</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-600 text-white p-10 rounded-[3rem] shadow-xl">
            <span className="text-[10px] font-black tracking-widest text-blue-200 uppercase">A Practical Step / 一个实际建议</span>
            <p className="text-lg font-medium text-blue-50 mt-2 leading-snug">{gentleStep}</p>
          </div>
          <button onClick={() => window.location.reload()} className="w-full py-6 bg-slate-100 text-slate-600 font-black rounded-3xl uppercase tracking-widest text-[10px] hover:bg-slate-200">Start a New Conversation</button>
        </div>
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
  const [bgGradient, setBgGradient] = useState(EMOTION_COLORS["default"]);
  const [textInput, setTextInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.dialogueHistory, state.isTyping]);

  const handleInteraction = async (message: string) => {
    if (state.currentStage === JourneyStage.JOURNAL || !message.trim()) return;
    if (EMOTION_COLORS[message]) setBgGradient(EMOTION_COLORS[message]);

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

  if (state.currentStage === JourneyStage.JOURNAL) return <SoulTideProfile assessment={state.assessment} strengths={state.discoveredStrengths} history={state.responses} />;

  const currentStageIndex = STAGES_ORDER.indexOf(state.currentStage);

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 font-quick transition-colors duration-1000 bg-gradient-to-br ${bgGradient}`}>
      <div className="w-full max-w-lg bg-white/40 backdrop-blur-3xl rounded-[4rem] border border-white/60 shadow-2xl flex flex-col h-[94vh] overflow-hidden relative">
        <div className="px-10 pt-12 pb-2 z-10 flex justify-center gap-3">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className={`h-2 rounded-full transition-all duration-700 ${idx === currentStageIndex ? 'w-4 bg-blue-400 shadow-blue-400/50 shadow-md' : idx < currentStageIndex ? 'w-2 bg-blue-300 opacity-60' : 'w-2 bg-blue-100'}`} />
          ))}
        </div>
        <MentorAvatar isTyping={state.isTyping} state={noriState} />
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 pb-8 custom-scroll space-y-2">
          {state.dialogueHistory.map((chat, idx) => <DialogueBubble key={idx} text={chat.text} sender={chat.sender} />)}
        </div>
        <div className="px-8 py-8 bg-white/60 border-t border-white/40">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {currentChoices.map((choice, idx) => (
                <button key={idx} onClick={() => handleInteraction(choice)} className="px-4 py-2 bg-white/80 hover:bg-blue-500 hover:text-white text-blue-900 text-xs font-bold rounded-xl border border-blue-50 transition-all">{choice}</button>
              ))}
            </div>
            <div className="relative">
              <input type="text" value={textInput} onChange={(e) => setTextInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleInteraction(textInput)} disabled={state.isTyping} placeholder="Your thoughts... / 你的想法..." className="w-full px-6 py-4 bg-white/90 border border-blue-50 rounded-2xl text-sm focus:ring-2 focus:ring-blue-200 outline-none" />
              <button onClick={() => handleInteraction(textInput)} disabled={state.isTyping || !textInput.trim()} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-blue-400 hover:text-blue-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
