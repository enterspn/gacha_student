import React from 'react';

const CyberpunkLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-cyber-black text-white selection:bg-neon-pink selection:text-white relative overflow-hidden">
            {/* Scanlines Overlay */}
            <div className="scanlines" />

            {/* Background Gradients */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-pink/10 rounded-full blur-[100px]" />
            </div>

            {/* Content */}
            <div className="relative z-10 min-h-screen flex flex-col pb-20 md:pb-0">
                {children}
            </div>
        </div>
    );
};

export default CyberpunkLayout;
