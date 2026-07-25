import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface BarDataItem {
  label: string;
  value: number;
  color?: string;
  gradient?: [string, string]; // e.g. ['#ec4899', '#a855f7']
}

interface AnimatedBarChartProps {
  data: BarDataItem[];
  height?: number;
  className?: string;
  formatValue?: (val: number) => string;
}

/**
 * Next-Level Animated Bar Chart
 * Features:
 * - SVG `rect` for crisp gradients and SVG glow filters
 * - Staggered spring physics cascade from the bottom
 * - Hover state with internal glass highlight overlay and floating tooltip
 * - Animated horizontal dashed grid lines
 */
export const AnimatedBarChart: React.FC<AnimatedBarChartProps> = ({
  data,
  height = 200,
  className = '',
  formatValue = (v) => `Rp ${(v / 1000).toFixed(0)}k`,
}) => {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Background grid lines (horizontal)
  const yAxisSteps = [0.25, 0.5, 0.75, 1];

  return (
    <div className={`w-full relative ${className}`}>
      <div className="relative" style={{ height }}>
        
        {/* Animated Grid Lines */}
        {yAxisSteps.map((ratio, i) => (
          <div
            key={ratio}
            className="absolute left-8 right-0 border-t border-dashed border-slate-200/40 z-0"
            style={{ bottom: `${ratio * 100}%` }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.1 * i, duration: 0.8, ease: "easeInOut" }}
              style={{ transformOrigin: 'left' }}
              className="absolute inset-0 border-t border-dashed border-slate-300/80"
            />
            <span className="absolute -left-8 -top-2.5 text-[9px] font-bold text-slate-400 font-mono">
              {formatValue(maxVal * ratio)}
            </span>
          </div>
        ))}

        {/* Bars Container */}
        <div className="absolute inset-0 left-8 flex items-end justify-between z-10 px-2">
          {data.map((item, i) => {
            const barPercent = (item.value / maxVal) * 100;
            const isHovered = hoveredIdx === i;
            
            // Use gradient if provided, fallback to solid color, fallback to default pink-purple
            const startColor = item.gradient?.[0] || item.color || '#ec4899';
            const endColor = item.gradient?.[1] || item.color || '#a855f7';

            return (
              <div
                key={i}
                className="flex flex-col items-center flex-1 h-full group cursor-pointer relative"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Floating Tooltip */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="absolute -top-12 bg-slate-800 text-white rounded-xl px-3 py-1.5 shadow-xl shadow-slate-900/20 z-50 whitespace-nowrap border border-slate-700 pointer-events-none"
                    >
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 rotate-45 border-b border-r border-slate-700" />
                      <span className="relative z-10 text-xs font-black font-mono tracking-tight">
                        {formatValue(item.value)}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="w-full flex justify-center h-full items-end relative">
                  {/* Subtle hover background highlight column */}
                  <motion.div 
                    className="absolute bottom-0 w-full rounded-xl bg-slate-100/50 pointer-events-none"
                    initial={false}
                    animate={{ height: isHovered ? '100%' : '0%' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />

                  {/* Ghost track (full height) */}
                  <div className="absolute bottom-0 w-full max-w-[32px] rounded-t-[8px] h-full bg-slate-50 border border-slate-100 pointer-events-none" />

                  {/* SVG for crisp rendering of gradients and filters */}
                  <div className="relative w-full max-w-[32px] h-full flex items-end justify-center pointer-events-none">
                    <svg className="w-full overflow-visible" style={{ height: '100%' }} preserveAspectRatio="none">
                      <defs>
                        <linearGradient id={`bar-grad-${i}`} x1="0" y1="1" x2="0" y2="0">
                          <stop offset="0%" stopColor={startColor} />
                          <stop offset="100%" stopColor={endColor} />
                        </linearGradient>
                        <filter id={`bar-glow-${i}`} x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                          <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                          </feMerge>
                        </filter>
                      </defs>
                      
                      <motion.rect
                        x="10%"
                        y="100%"
                        width="80%"
                        height="0%"
                        rx="6" // Rounded caps
                        fill={`url(#bar-grad-${i})`}
                        filter={isHovered ? `url(#bar-glow-${i})` : 'none'}
                        initial={{ y: "100%", height: "0%" }}
                        animate={{ 
                          y: `${100 - barPercent}%`, 
                          height: `${barPercent}%`,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 70,
                          damping: 15,
                          delay: i * 0.08, // Stagger cascade
                        }}
                        className="transition-all duration-300"
                      />
                    </svg>

                    {/* Glass highlight overlay inside the bar */}
                    <motion.div
                      className="absolute bottom-0 w-[80%] rounded-t-[6px] bg-gradient-to-t from-transparent via-white/10 to-white/30"
                      initial={{ height: "0%" }}
                      animate={{ height: `${barPercent}%` }}
                      transition={{ type: 'spring', stiffness: 70, damping: 15, delay: i * 0.08 }}
                    />
                  </div>
                </div>

                {/* X-Axis Label */}
                <span className={`text-[9px] font-black uppercase tracking-widest mt-2 transition-colors duration-300 ${
                  isHovered ? 'text-slate-800' : 'text-slate-400'
                }`}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
