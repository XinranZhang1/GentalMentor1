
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
    }, 4000); // Ripple every 4 seconds
    return () => clearInterval(interval);
  }, []);

  const getStateClasses = () => {
    switch (state) {
      case 'joyful': return 'animate-[spin_6s_linear_infinite]'; 
      case 'encouraging': return 'animate-[bounce_3s_infinite] scale-105';
      case 'curious': return 'rotate-6 translate-x-1';
      case 'reflective': return 'animate-[pulse_5s_infinite] -rotate-2';
      case 'worried': return 'animate-pulse scale-95 opacity-90';
      default: return 'animate-float';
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

  return (
    <div className="relative w-64 h-56 mx-auto mb-2 flex items-center justify-center select-none group">
      {/* Ripple Animation */}
      <div 
        key={ripple} 
        className="absolute w-32 h-32 border-2 border-white/30 rounded-full animate-[ping_3s_ease-out_forwards]"
      />
      
      <div className={`relative z-10 transition-all duration-700 ${isTyping ? 'scale-105' : getStateClasses()}`}>
        <svg viewBox="0 0 200 200" className="w-48 h-48 drop-shadow-[0_15px_30px_rgba(0,0,0,0.1)] overflow-visible">
          <style>
            {`
              @keyframes tail-sway {
                0%, 100% { transform: rotate(-5deg); }
                50% { transform: rotate(15deg); }
              }
              .tail-part {
                transform-origin: 100px 150px;
                animation: tail-sway 4s ease-in-out infinite;
              }
            `}
          </style>
          
          {/* Nori's Body */}
          <g>
            {/* Tail */}
            <path 
              className="tail-part"
              d="M100 150 L140 180 Q150 190 130 190 L100 170" 
              fill="#d1dce5" 
            />
            {/* Main Body */}
            <path d="M40 120 Q30 70 100 65 Q170 70 160 120 Q155 165 100 170 Q45 165 40 120" fill="#d1dce5" />
            <ellipse cx="100" cy="135" rx="45" ry="30" fill="#eef2f5" opacity="0.7" />
          </g>

          {/* Face Area */}
          <g transform="translate(100, 100)">
            {getEyes()}
            <circle cx="-10" cy="15" r="12" fill="#ffffff" opacity="0.95" />
            <circle cx="10" cy="15" r="12" fill="#ffffff" opacity="0.95" />
            
            {/* Simple mouth */}
            <path d="M-5 12 Q0 18 5 12" fill="#334155" />
            
            {/* Whiskers */}
            <g stroke="#94a3b8" strokeWidth="1" opacity="0.4">
              <line x1="-18" y1="18" x2="-40" y2="16" />
              <line x1="-18" y1="22" x2="-38" y2="28" />
              <line x1="18" y1="18" x2="40" y2="16" />
              <line x1="18" y1="22" x2="38" y2="28" />
            </g>
          </g>
          
          {/* Pearl */}
          <circle cx="100" cy="135" r="7" fill="white" className="pearl-glow" />
        </svg>
      </div>
    </div>
  );
};
