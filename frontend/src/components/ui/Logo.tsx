import React from 'react';

interface LogoProps {
  className?: string;
  withText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = "w-8 h-8", 
  withText = false 
}) => {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`relative shrink-0 flex items-center justify-center ${className}`}>
        {/* Glowing background halo */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#3A4BFF] via-[#38BDF8] to-emerald-400 rounded-xl opacity-30 blur-[6px]" />
        
        {/* Core Logo SVG */}
        <svg 
          viewBox="0 0 36 36" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full relative z-10 drop-shadow-md"
        >
          {/* Base rounded container */}
          <rect width="36" height="36" rx="9" fill="#0C1322" stroke="#1E293B" strokeWidth="1.5" />
          
          {/* Neural grid matrix dots */}
          <circle cx="9" cy="9" r="1" fill="#3A4BFF" fillOpacity="0.4" />
          <circle cx="27" cy="9" r="1" fill="#38BDF8" fillOpacity="0.4" />
          <circle cx="9" cy="27" r="1" fill="#10B981" fillOpacity="0.4" />
          <circle cx="27" cy="27" r="1" fill="#3A4BFF" fillOpacity="0.4" />
          
          {/* First Candlestick: session 1 (neutral/blue) */}
          <line x1="12" y1="17" x2="12" y2="25" stroke="#3A4BFF" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="10.5" y="19" width="3" height="4" rx="0.75" fill="#3A4BFF" />
          
          {/* Second Candlestick: session 2 (bullish cyan) */}
          <line x1="18" y1="12" x2="18" y2="23" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="16.5" y="14" width="3" height="6" rx="0.75" fill="#38BDF8" />
          
          {/* Third Candlestick: session 3 (breakout emerald) */}
          <line x1="24" y1="8" x2="24" y2="19" stroke="#10B981" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="22.5" y="9" width="3" height="7" rx="0.75" fill="#10B981" />
          
          {/* Predictive Neural Wave Curve (LSTM hidden state spline) */}
          <path 
            d="M 8 23 C 12 21, 15 17, 18 15 C 21 13, 24 9, 28 8" 
            stroke="url(#stockvision-grad)" 
            strokeWidth="2" 
            strokeLinecap="round" 
          />
          
          {/* Prediction Horizon Node (Glowing tip) */}
          <circle cx="28" cy="8" r="2.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1" />

          {/* Gradients */}
          <defs>
            <linearGradient id="stockvision-grad" x1="8" y1="23" x2="28" y2="8" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3A4BFF" />
              <stop offset="0.5" stopColor="#38BDF8" />
              <stop offset="1" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {withText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="font-extrabold tracking-tight text-white font-sans text-base">
              StockVision
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-[#3A4BFF] text-white shadow-sm shadow-[#3A4BFF]/40 tracking-wider">
              AI
            </span>
          </div>
          <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
            Deep Sequence Forecasting
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
