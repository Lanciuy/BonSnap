import React from 'react';
import { motion } from 'motion/react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  /** KokonutUI glass depth intensity: 'light' | 'medium' | 'deep' */
  depth?: 'light' | 'medium' | 'deep';
}

/**
 * KokonutUI-inspired glass card with layered inner shadows, subtle backdrop
 * blur, and a ring highlight. Pairs with Framer Motion for entrance animations.
 * The `depth` prop controls the visual glass thickness/shadow intensity.
 */
const depthStyles = {
  light: 'shadow-[0_0_6px_rgba(0,0,0,0.02),0_2px_6px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.1)]',
  medium: 'shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.15),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.1),0_0_12px_rgba(255,255,255,0.05)]',
  deep: 'shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3px_rgba(255,255,255,0.85),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.6),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.6),inset_0_0_6px_6px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(255,255,255,0.06),0_0_12px_rgba(0,0,0,0.15)]',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  onClick,
  depth = 'medium',
}) => {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      className={`relative overflow-hidden rounded-3xl border border-white/20 bg-white/60 backdrop-blur-xl ${depthStyles[depth]} ${className}`}
    >
      {/* Top highlight edge — KokonutUI signature */}
      <div className="absolute inset-x-0 -top-px h-px w-full bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
      {children}
    </motion.div>
  );
};
