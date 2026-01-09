
import React from 'react';

interface DialogueBubbleProps {
  text: string;
  sender: 'mentor' | 'user';
}

export const DialogueBubble: React.FC<DialogueBubbleProps> = ({ text, sender }) => {
  const isMentor = sender === 'mentor';
  return (
    <div className={`flex ${isMentor ? 'justify-start' : 'justify-end'} mb-6 animate-card`}>
      <div 
        className={`max-w-[90%] p-6 rounded-[2rem] shadow-lg transition-all border ${
          isMentor 
            ? 'bg-white/95 backdrop-blur text-slate-800 rounded-bl-none border-white/50' 
            : 'bg-blue-600 text-white rounded-br-none border-blue-400/50 shadow-blue-900/10 backdrop-blur-md'
        }`}
      >
        <p className={`text-sm md:text-base leading-relaxed ${isMentor ? 'font-medium' : 'font-bold'}`}>
          {text}
        </p>
      </div>
    </div>
  );
};
