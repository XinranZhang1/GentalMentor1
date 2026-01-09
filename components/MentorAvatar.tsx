
import React, { useState, useEffect } from 'react';

interface MentorAvatarProps {
  isTyping?: boolean;
  state?: 'calm' | 'curious' | 'encouraging' | 'reflective' | 'worried' | 'joyful';
}

export const MentorAvatar: React.FC<MentorAvatarProps> = ({ isTyping, state = 'calm' }) => {
  const [isWinking, setIsWinking] = useState(false);

  useEffect(() => {
    if (isTyping || state === 'joyful') {
      const interval = setInterval(() => {
        setIsWinking(prev => !prev);
        setTimeout(() => setIsWinking(false), 500);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [isTyping, state]);

  const getStateClasses = () => {
    switch (state) {
      case 'joyful': return 'animate-[spin_4s_linear_infinite]'; // Swim circles
      case 'encouraging': return 'animate-[bounce_2s_infinite] scale-110'; // Swim faster
      case 'curious': return 'rotate-12 translate-x-2'; // Head tilt
      case 'reflective': return 'animate-[pulse_4s_infinite] -rotate-3'; // Gentle sway
      case 'worried': return 'animate-pulse scale-95 opacity-80'; // Hesitant
      default: return 'animate-float'; // Calm
    }
  };

  const getEyes = () => {
    if (state === 'joyful') return (
      <g>
        <path d="M-38 -5 Q-28 -15 -18 -5" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M18 -5 Q28 -15 38 -5" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    );
    if (state === 'worried') return (
      <g>
        <ellipse cx="-28" cy="-5" rx="9" ry="7" fill="#1e293b" />
        <ellipse cx="28" cy="-5" rx="9" ry="7" fill="#1e293b" />
        <path d="M-35 -18 Q-28 -22 -21 -18" stroke="#1e293b" strokeWidth="2" fill="none" />
        <path d="M21 -18 Q28 -22 35 -18" stroke="#1e293b" strokeWidth="2" fill="none" />
      </g>
    );
    return (
      <g>
        <circle cx="-28" cy="-5" r="10" fill="#1e293b" />
        <circle cx="28" cy="-5" r="10" fill="#1e293b" />
        <circle cx="-31" cy="-8" r="3.5" fill="#ffffff" opacity="0.9" />
        <circle cx="25" cy="-8" r="3.5" fill="#ffffff" opacity="0.9" />
      </g>
    );
  };

  const getMouth = () => {
    if (state === 'joyful' || state === 'encouraging') return <path d="M-8 18 Q0 28 8 18" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />;
    if (state === 'worried') return <path d="M-6 24 Q0 18 6 24" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />;
    return <path d="M-5 12 Q0 18 5 12" fill="#334155" />;
  };

  return (
    <div className="relative w-64 h-60 mx-auto mb-2 flex items-center justify-center cursor-pointer select-none group">
      <div className={`absolute inset-0 bg-blue-300 rounded-full blur-[80px] transition-all duration-1000 ${isTyping || state === 'joyful' ? 'opacity-40 scale-125' : 'opacity-10 scale-100'}`}></div>
      
      <div className={`relative z-10 transition-all duration-700 ${isTyping ? 'scale-105' : getStateClasses()}`}>
        <svg viewBox="0 0 200 200" className="w-56 h-56 drop-shadow-[0_25px_50px_rgba(0,0,0,0.1)] overflow-visible">
          <g>
            <path d="M40 120 Q30 70 100 65 Q170 70 160 120 Q155 165 100 170 Q45 165 40 120" fill="#d1dce5" />
            <ellipse cx="100" cy="135" rx="45" ry="30" fill="#eef2f5" opacity="0.7" />
          </g>

          {/* Face Area */}
          <g transform="translate(100, 100)">
            {getEyes()}
            <circle cx="-10" cy="15" r="12" fill="#ffffff" opacity="0.95" />
            <circle cx="10" cy="15" r="12" fill="#ffffff" opacity="0.95" />
            {getMouth()}
            
            {/* Whiskers */}
            <g stroke="#94a3b8" strokeWidth="1" opacity="0.4">
              <line x1="-18" y1="18" x2="-40" y2="16" />
              <line x1="-18" y1="22" x2="-38" y2="28" />
              <line x1="18" y1="18" x2="40" y2="16" />
              <line x1="18" y1="22" x2="38" y2="28" />
            </g>
          </g>
          <circle cx="100" cy="135" r="7" fill="white" className="pearl-glow" />
        </svg>
      </div>
    </div>
  );
};
