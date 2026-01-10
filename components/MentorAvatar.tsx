
import React, { useState, useEffect } from 'react';

interface MentorAvatarProps {
  isTyping?: boolean;
  state?: 'calm' | 'curious' | 'encouraging' | 'reflective' | 'worried' | 'joyful';
}

export const MentorAvatar: React.FC<MentorAvatarProps> = ({ isTyping, state = 'calm' }) => {
  const [ripple, setRipple] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRipple(prev => prev + 1);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const getStateClasses = () => {
    switch (state) {
      case 'joyful': return 'animate-[bounce_1s_infinite]'; 
      case 'encouraging': return 'animate-[pulse_2s_infinite] scale-105';
      case 'curious': return 'rotate-3 translate-x-1';
      case 'reflective': return 'opacity-90';
      case 'worried': return 'animate-[wiggle_1s_infinite] scale-95';
      default: return 'animate-float';
    }
  };

  const getEyes = () => {
    if (state === 'joyful') return (
      <g>
        <path d="M-30 -5 Q-22 -12 -14 -5" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M14 -5 Q22 -12 30 -5" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    );
    if (state === 'worried') return (
      <g>
        <circle cx="-22" cy="-5" r="7" fill="#1e293b" />
        <circle cx="22" cy="-5" r="7" fill="#1e293b" />
        <path d="M-28 -14 Q-22 -18 -16 -14" stroke="#1e293b" strokeWidth="2" fill="none" />
        <path d="M16 -14 Q22 -18 28 -14" stroke="#1e293b" strokeWidth="2" fill="none" />
      </g>
    );
    return (
      <g>
        <circle cx="-22" cy="-5" r="8" fill="#1e293b" />
        <circle cx="22" cy="-5" r="8" fill="#1e293b" />
        <circle cx="-24" cy="-8" r="3" fill="#ffffff" />
        <circle cx="20" cy="-8" r="3" fill="#ffffff" />
      </g>
    );
  };

  return (
    <div className="relative w-64 h-52 mx-auto mb-2 flex items-center justify-center select-none overflow-visible">
      <style>
        {`
          @keyframes body-breathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
          @keyframes wiggle {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px); }
            75% { transform: translateX(2px); }
          }
          .nori-body {
            animation: body-breathe 4s ease-in-out infinite;
          }
        `}
      </style>

      {/* Ripple Effect (Simulating water surface) */}
      <div 
        key={ripple} 
        className="absolute w-44 h-16 border-2 border-white/40 rounded-[50%] animate-[ping_4s_ease-out_forwards] opacity-0"
        style={{ top: '65%' }}
      />
      
      <div className={`relative z-10 transition-all duration-700 ${isTyping ? 'scale-105' : getStateClasses()}`}>
        <svg viewBox="0 0 200 200" className="w-48 h-48 drop-shadow-[0_10px_20px_rgba(0,43,91,0.15)] overflow-visible">
          
          {/* Main Body (No Tail) */}
          <g className="nori-body">
            {/* Flippers - Tucked in for cuteness */}
            <path d="M55 120 Q40 125 45 145 Q55 155 70 140" fill="#d1dce5" />
            <path d="M145 120 Q160 125 155 145 Q145 155 130 140" fill="#d1dce5" />
            
            {/* Rounder "Loaf" Body */}
            <path d="M50 110 Q40 40 100 35 Q160 40 150 110 Q145 165 100 165 Q55 165 50 110" fill="#d1dce5" />
            
            {/* Belly Patch */}
            <ellipse cx="100" cy="130" rx="42" ry="28" fill="#f8fafc" opacity="0.8" />
          </g>

          {/* Face */}
          <g transform="translate(100, 90)">
            {getEyes()}
            
            {/* Muzzle */}
            <circle cx="-8" cy="12" r="10" fill="white" />
            <circle cx="8" cy="12" r="10" fill="white" />
            <path d="M-3 10 Q0 14 3 10" fill="#1e293b" />
            
            {/* Blush */}
            <circle cx="-35" cy="8" r="5" fill="#fb7185" opacity="0.3" />
            <circle cx="35" cy="8" r="5" fill="#fb7185" opacity="0.3" />

            {/* Whiskers */}
            <g stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" opacity="0.6">
              <line x1="-15" y1="12" x2="-35" y2="10" />
              <line x1="-15" y1="16" x2="-32" y2="20" />
              <line x1="15" y1="12" x2="35" y2="10" />
              <line x1="15" y1="16" x2="32" y2="20" />
            </g>
          </g>
          
          {/* Pearl */}
          <circle cx="100" cy="120" r="6" fill="white" className="pearl-glow" />
        </svg>
      </div>
    </div>
  );
};
