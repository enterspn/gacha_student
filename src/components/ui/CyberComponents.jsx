import React from 'react';

export const CyberButton = ({ children, onClick, className = '', variant = 'primary', ...props }) => {
    const baseStyles = "relative px-6 py-2 font-display font-bold uppercase tracking-wider transition-all duration-300 clip-path-polygon";

    const variants = {
        primary: "bg-neon-blue/10 text-neon-blue border border-neon-blue hover:bg-neon-blue/20 hover:shadow-[0_0_15px_rgba(0,243,255,0.5)]",
        secondary: "bg-neon-pink/10 text-neon-pink border border-neon-pink hover:bg-neon-pink/20 hover:shadow-[0_0_15px_rgba(255,0,255,0.5)]",
        danger: "bg-red-500/10 text-red-500 border border-red-500 hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.5)]",
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className} group`}
            onClick={onClick}
            {...props}
        >
            <span className="relative z-10">{children}</span>
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>
    );
};

export const CyberCard = ({ children, className = '', soloGlow, ...props }) => {
    return (
        <div
            className={`relative bg-cyber-dark/80 backdrop-blur-md border border-white/10 p-6 ${soloGlow ? 'solo-card-glow border-[#38bdf8]/30' : ''} ${className}`}
            {...props}
        >
            <div className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 ${soloGlow ? 'border-[#38bdf8]' : 'border-neon-blue'}`} />
            <div className={`absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 ${soloGlow ? 'border-[#38bdf8]' : 'border-neon-blue'}`} />
            <div className={`absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 ${soloGlow ? 'border-[#38bdf8]' : 'border-neon-blue'}`} />
            <div className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 ${soloGlow ? 'border-[#38bdf8]' : 'border-neon-blue'}`} />
            {children}
        </div>
    );
};

export const CyberInput = ({ label, className = '', id, ...props }) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : 'input');

    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-neon-blue font-mono text-sm uppercase tracking-wider cursor-pointer select-none"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className="bg-cyber-dark/50 border-b border-white/20 px-4 py-2 font-mono text-white focus:border-neon-blue focus:outline-none focus:bg-neon-blue/5 transition-colors placeholder-white/30 relative z-20"
                {...props}
            />
        </div>
    );
};
