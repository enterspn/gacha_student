import React from 'react';

/* Solo Leveling style: circuit/tech background */
const CircuitBg = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden">
    <svg className="absolute inset-0 w-full h-full opacity-[0.06]" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="circuit-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#38bdf8" strokeWidth="0.4" />
        </pattern>
        <linearGradient id="line-glow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#circuit-grid)" />
      <path d="M0,18 Q20,8 45,18 T100,18" fill="none" stroke="url(#line-glow)" strokeWidth="1.2" />
      <path d="M0,58 Q40,48 50,58 T100,58" fill="none" stroke="url(#line-glow)" strokeWidth="0.8" />
    </svg>
    <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-[#071018] to-[#030712]" />
    <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#38bdf8] rounded-full blur-[120px] opacity-[0.08]" />
    <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-[#38bdf8] rounded-full blur-[100px] opacity-[0.06]" />
  </div>
);

const CyberpunkLayout = ({ children }) => {
  return (
    <div className="min-h-screen solo-circuit-bg text-white selection:bg-[#38bdf8] selection:text-[#030712] relative overflow-hidden">
      <CircuitBg />
      <div className="scanlines" />

      {/* Legacy gradient orbs (softer) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-neon-blue/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-neon-pink/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 min-h-screen min-h-[100dvh] flex flex-col w-full max-w-full overflow-x-hidden pb-20 md:pb-0">
        {children}
      </div>
    </div>
  );
};

export default CyberpunkLayout;
