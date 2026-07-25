import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { motion } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  className?: string;
  format?: (val: number) => string;
  delay?: number;
}

/**
 * Animejs v4 uses named exports (`animate`) instead of the v3 default export.
 * Uses a proxy object target with an `onUpdate` callback to write formatted
 * values into the DOM node without triggering React re-renders.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ 
  value, 
  className = '', 
  format = (val) => val.toLocaleString('id-ID'),
  delay = 0 
}) => {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    // Cancel any in-flight animation before starting a new one
    if (animRef.current) {
      animRef.current.pause();
    }

    const proxy = { val: 0 };

    animRef.current = animate(proxy, {
      val: value,
      duration: 2000,
      delay: delay,
      ease: 'outExpo',
      onUpdate: () => {
        if (node) {
          node.textContent = format(Math.round(proxy.val));
        }
      },
    });

    return () => {
      if (animRef.current) {
        animRef.current.pause();
      }
    };
  }, [value, format, delay]);

  return <motion.span ref={nodeRef} className={className}>0</motion.span>;
};
