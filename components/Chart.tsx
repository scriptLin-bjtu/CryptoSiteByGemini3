import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartPoint } from '../types';

interface ChartProps {
  data: ChartPoint[];
  color?: string;
  loading?: boolean;
}

const Chart: React.FC<ChartProps> = ({ data, color = '#00f3ff', loading }) => {
  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-cyber-neonBlue/5 animate-pulse"></div>
        <div className="text-cyber-neonBlue font-mono animate-bounce">LOADING_DATA_STREAM...</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center text-gray-500 font-mono">
        NO_SIGNAL_RECEIVED
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" vertical={false} />
        <XAxis 
          dataKey="date" 
          hide={true} 
        />
        <YAxis 
          domain={['dataMin', 'dataMax']} 
          orientation="right" 
          tick={{fill: '#6b7280', fontSize: 10, fontFamily: 'monospace'}}
          axisLine={false}
          tickLine={false}
          tickFormatter={(val) => `$${val.toLocaleString()}`}
          width={60}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#0a0a12', 
            border: `1px solid ${color}`,
            borderRadius: '0px',
            boxShadow: `0 0 10px ${color}30`
          }}
          itemStyle={{ color: color, fontFamily: 'monospace' }}
          labelStyle={{ color: '#9ca3af', fontSize: '12px', marginBottom: '5px' }}
        />
        <Area 
          type="monotone" 
          dataKey="price" 
          stroke={color} 
          strokeWidth={2}
          fillOpacity={1} 
          fill="url(#colorPrice)" 
          isAnimationActive={true}
          baseValue="dataMin"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default Chart;