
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
        className={`max-w-[90%] p-6 rounded-[2rem] shadow-sm transition-all border ${
          isMentor 
            ? 'bg-white/90 backdrop-blur text-gray-800 rounded-bl-none border-blue-50/50' 
            : 'bg-blue-500 text-white rounded-br-none border-blue-400 shadow-blue-100'
        }`}
      >
        <p className={`text-sm md:text-base leading-relaxed ${isMentor ? 'font-medium opacity-90' : 'font-bold'}`}>
          {text}
        </p>
      </div>
    </div>
  );
};
