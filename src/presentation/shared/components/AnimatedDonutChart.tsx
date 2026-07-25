import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { animate } from 'animejs';

interface DonutSegment {
  name: string;
  value: number;
  color: string;
  gradient?: [string, string]; // Optional two-color gradient, e.g., ['#3b82f6', '#8b5cf6']
}

interface AnimatedDonutChartProps {
  data: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  totalLabel?: string;
  totalValue?: string;
  className?: string;
  formatValue?: (val: number) => string;
}

/**
 * Next-Level Animated Donut Chart
 * Features:
 * - motion.dev spring physics with staggered draw
 * - Hover interactions with slice pop-out translation
 * - SVG linear gradients and drop-shadow filters
 * - Anime.js center counter with elastic easing
 * - KokonutUI-inspired floating glass tooltip
 */
export const AnimatedDonutChart: React.FC<AnimatedDonutChartProps> = ({
  data,
  size = 220,
  strokeWidth = 24,
  totalLabel = 'Total',
  totalValue,
  className = '',
  formatValue = (v) => `Rp ${v.toLocaleString('id-ID')}`,
}) => {
  const totalNumeric = data.reduce((s, d) => s + d.value, 0);
  const displayValue = totalValue ?? formatValue(totalNumeric);

  // Extra padding so hover expansion doesn't clip
  const radius = (size - strokeWidth) / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Build segments with offset and hover math
  const segments: any[] = [];
  let accumulated = 0;
  const gap = data.length > 1 ? 12 : 0; // px gap between slices

  data.forEach((seg, i) => {
    const percent = totalNumeric > 0 ? seg.value / totalNumeric : 0;
    const length = Math.max(percent * circumference - gap, 0.01);
    
    // Calculate the middle angle for hover pop-out translation
    const startAngle = (accumulated / circumference) * 360 - 90;
    const endAngle = startAngle + (length / circumference) * 360;
    const midAngle = (startAngle + endAngle) / 2;
    const midAngleRad = (midAngle * Math.PI) / 180;
    
    // Slight push outward on hover
    const hoverX = Math.cos(midAngleRad) * 6;
    const hoverY = Math.sin(midAngleRad) * 6;

    // Use solid color as fallback if no gradient is provided
    const startColor = seg.gradient?.[0] || seg.color;
    const endColor = seg.gradient?.[1] || seg.color;

    segments.push({
      ...seg,
      index: i,
      offset: accumulated,
      length,
      percent: percent * 100,
      hoverX,
      hoverY,
      gradientId: `donut-grad-${i}`,
      startColor,
      endColor,
    });
    accumulated += percent * circumference;
  });

  const [activeSegment, setActiveSegment] = useState<number | null>(null);

  // Anime.js center counter
  const counterRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = counterRef.current;
    if (!node || totalNumeric === 0) return;
    const proxy = { val: 0 };
    const ctrl = animate(proxy, {
      val: totalNumeric,
      duration: 2500,
      delay: 500,
      ease: 'easeOutElastic(1, .8)', // Bouncier premium easing
      onUpdate: () => {
        if (node) node.textContent = formatValue(Math.round(proxy.val));
      },
    });
    return () => { ctrl.pause(); };
  }, [totalNumeric, formatValue]);

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-2xl overflow-visible">
        <defs>
          {segments.map((seg) => (
            <linearGradient key={seg.gradientId} id={seg.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={seg.startColor} />
              <stop offset="100%" stopColor={seg.endColor} />
            </linearGradient>
          ))}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient background glow ring */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth + 10}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />

        {/* Base track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-slate-100/60"
          strokeWidth={strokeWidth}
        />

        {/* HUD / Tech inner rotating ring */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius - strokeWidth}
          fill="none"
          stroke="currentColor"
          className="text-slate-200"
          strokeWidth={1.5}
          strokeDasharray="4 8 12 8"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: 'center' }}
        />

        {/* Animated segments */}
        {segments.map((seg, i) => {
          const isActive = activeSegment === i;
          return (
            <motion.circle
              key={i}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={`url(#${seg.gradientId})`}
              strokeWidth={isActive ? strokeWidth + 6 : strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${seg.length} ${circumference - seg.length}`}
              initial={{
                strokeDashoffset: circumference,
                rotate: -90 + (seg.offset / circumference) * 360,
                x: 0,
                y: 0,
              }}
              animate={{
                strokeDashoffset: circumference - seg.length,
                rotate: -90 + (seg.offset / circumference) * 360,
                x: isActive ? seg.hoverX : 0,
                y: isActive ? seg.hoverY : 0,
              }}
              transition={{
                strokeDashoffset: { type: 'spring', stiffness: 50, damping: 20, delay: i * 0.15 + 0.3 },
                x: { type: 'spring', stiffness: 400, damping: 25 },
                y: { type: 'spring', stiffness: 400, damping: 25 },
                strokeWidth: { type: 'spring', stiffness: 400, damping: 25 }
              }}
              style={{ transformOrigin: `${center}px ${center}px` }}
              className="cursor-pointer outline-none"
              onMouseEnter={() => setActiveSegment(i)}
              onMouseLeave={() => setActiveSegment(null)}
              filter={isActive ? 'url(#glow)' : 'none'}
            />
          );
        })}
      </svg>

      {/* Center content - Glass circle */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8, type: "spring" }}
          className="flex flex-col items-center justify-center bg-white/40 backdrop-blur-md rounded-full border border-white/60 shadow-inner"
          style={{ width: radius * 2 - strokeWidth * 2 - 8, height: radius * 2 - strokeWidth * 2 - 8 }}
        >
          <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black mb-1">{totalLabel}</span>
          <span ref={counterRef} className="text-xl font-black tracking-tighter text-slate-800 font-mono">
            0
          </span>
        </motion.div>
      </div>

      {/* Floating Tooltip with KokonutUI style glass */}
      <AnimatePresence>
        {activeSegment !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="absolute -bottom-6 bg-white/90 backdrop-blur-2xl rounded-2xl px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-white/50 z-50 min-w-[140px]"
          >
            <div className="flex items-center justify-between gap-4 mb-1">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full shadow-inner" 
                  style={{ background: `linear-gradient(135deg, ${segments[activeSegment].startColor}, ${segments[activeSegment].endColor})` }} 
                />
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">{segments[activeSegment].name}</span>
              </div>
              <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                {segments[activeSegment].percent.toFixed(1)}%
              </span>
            </div>
            <div className="text-base font-black font-mono text-slate-800 tracking-tight mt-1">
              {formatValue(segments[activeSegment].value)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
