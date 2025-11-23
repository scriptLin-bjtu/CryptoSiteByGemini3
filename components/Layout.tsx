import React, { ReactNode } from 'react';
import { Terminal, Activity, ShieldAlert, Cpu } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-cyber-black text-cyber-neonBlue font-sans selection:bg-cyber-neonPink selection:text-white relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern bg-[length:40px_40px] opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyber-black/50 to-cyber-black pointer-events-none"></div>

      {/* Header */}
      <header className="border-b border-cyber-gray bg-cyber-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-8 h-8 text-cyber-neonPink animate-pulse" />
            <span className="text-2xl font-display font-bold tracking-wider text-white glitch" data-text="NEON.NEXUS">
              NEON.NEXUS
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm font-mono text-gray-400">
            <div className="hidden md:flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyber-neonGreen animate-ping"></span>
              <span>SYSTEM ONLINE</span>
            </div>
            <div className="flex items-center gap-2 border border-cyber-neonBlue/30 px-3 py-1 rounded bg-cyber-black/50">
              <Terminal className="w-4 h-4" />
              <span>V.2.0.45</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {children}
      </main>

      {/* Decorative Scanline */}
      <div className="fixed top-0 left-0 w-full h-1 bg-cyber-neonBlue/20 shadow-[0_0_10px_#00f3ff] z-50 animate-scanline pointer-events-none opacity-30"></div>
      
      <style>{`
        @keyframes scanline {
          0% { top: -10%; }
          100% { top: 110%; }
        }
        .animate-scanline {
          animation: scanline 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Layout;