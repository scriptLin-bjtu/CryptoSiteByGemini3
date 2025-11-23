import React, { ReactNode } from 'react';

interface CyberCardProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
  borderColor?: 'blue' | 'pink' | 'green' | 'red';
}

const borderColors = {
  blue: 'border-cyber-neonBlue/30 hover:border-cyber-neonBlue/60',
  pink: 'border-cyber-neonPink/30 hover:border-cyber-neonPink/60',
  green: 'border-cyber-neonGreen/30 hover:border-cyber-neonGreen/60',
  red: 'border-cyber-neonRed/30 hover:border-cyber-neonRed/60',
};

const titleColors = {
  blue: 'text-cyber-neonBlue',
  pink: 'text-cyber-neonPink',
  green: 'text-cyber-neonGreen',
  red: 'text-cyber-neonRed',
};

const CyberCard: React.FC<CyberCardProps> = ({ title, children, icon, className = '', borderColor = 'blue' }) => {
  return (
    <div className={`
      relative bg-cyber-dark/60 backdrop-blur-sm border ${borderColors[borderColor]} 
      transition-colors duration-300 group overflow-hidden ${className}
    `}>
      {/* Corner Accents */}
      <div className={`absolute top-0 left-0 w-2 h-2 border-t border-l ${borderColors[borderColor].split(' ')[0].replace('/30','')} z-10`}></div>
      <div className={`absolute top-0 right-0 w-2 h-2 border-t border-r ${borderColors[borderColor].split(' ')[0].replace('/30','')} z-10`}></div>
      <div className={`absolute bottom-0 left-0 w-2 h-2 border-b border-l ${borderColors[borderColor].split(' ')[0].replace('/30','')} z-10`}></div>
      <div className={`absolute bottom-0 right-0 w-2 h-2 border-b border-r ${borderColors[borderColor].split(' ')[0].replace('/30','')} z-10`}></div>

      {/* Header */}
      <div className="bg-cyber-black/40 px-4 py-2 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className={`${titleColors[borderColor]}`}>{icon}</span>}
          <h3 className={`font-display text-sm uppercase tracking-widest ${titleColors[borderColor]}`}>
            {title}
          </h3>
        </div>
        <div className="flex gap-1">
          <div className={`w-1 h-1 rounded-full ${titleColors[borderColor].replace('text-', 'bg-')}`}></div>
          <div className={`w-1 h-1 rounded-full ${titleColors[borderColor].replace('text-', 'bg-')} opacity-50`}></div>
          <div className={`w-1 h-1 rounded-full ${titleColors[borderColor].replace('text-', 'bg-')} opacity-25`}></div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

export default CyberCard;