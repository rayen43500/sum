import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface SCADAIndicatorProps {
  title: string;
  value: string | number;
  unit: string;
  status?: 'Normal' | 'Warning' | 'Critical';
  statusLabel?: string;
  history?: number[];
  icon?: React.ComponentType<any>;
}

export default function SCADAIndicator({
  title,
  value,
  unit,
  status = 'Normal',
  statusLabel,
  history = [],
  icon: Icon
}: SCADAIndicatorProps) {

  // SVG Sparkline calculation
  const renderSparkline = () => {
    const width = 140;
    const height = 35;
    const padding = 3;

    if (!history || history.length < 2) return null;

    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min === 0 ? 1 : max - min;

    const points = history.map((val, index) => {
      const x = (index / (history.length - 1)) * (width - 2 * padding) + padding;
      const y = height - ((val - min) / range) * (height - 2 * padding) - padding;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const pathData = `M ${points.join(' L ')}`;
    const areaData = `${pathData} L ${width - padding},${height} L ${padding},${height} Z`;

    const strokeColor = 
      status === 'Critical' ? '#ef4444' : 
      status === 'Warning' ? '#f59e0b' : '#06b6d4';

    const fillColor = 
      status === 'Critical' ? 'rgba(239, 68, 68, 0.08)' : 
      status === 'Warning' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(6, 182, 212, 0.08)';

    return (
      <svg width={width} height={height} className="overflow-visible">
        {/* Shaded Area */}
        <path d={areaData} fill={fillColor} stroke="none" />
        {/* Trend Line */}
        <path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Current Endpoint Pulse dot */}
        {points.length > 0 && (
          <circle
            cx={points[points.length - 1].split(',')[0]}
            cy={points[points.length - 1].split(',')[1]}
            r="3"
            fill={strokeColor}
            className="animate-pulse"
          />
        )}
      </svg>
    );
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'Critical':
        return {
          bg: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
          dot: 'bg-rose-500',
          border: 'border-l-4 border-l-rose-500'
        };
      case 'Warning':
        return {
          bg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
          dot: 'bg-amber-500',
          border: 'border-l-4 border-l-amber-500'
        };
      default:
        return {
          bg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
          dot: 'bg-emerald-500',
          border: 'border-l-4 border-l-emerald-500'
        };
    }
  };

  const conf = getStatusConfig();

  return (
    <div className={`scada-panel ${conf.border} flex items-center justify-between`}>
      <div className="space-y-2 flex-1 min-w-0 pr-3">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500" />}
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            {title}
          </span>
        </div>
        
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {typeof value === 'number' && !Number.isInteger(value) ? value.toFixed(2) : value}
          </span>
          <span className="text-xs font-bold text-slate-400 uppercase">{unit}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase border ${conf.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`}></span>
            {statusLabel || status}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1">
        {renderSparkline()}
        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">LIVE TREND</span>
      </div>
    </div>
  );
}
