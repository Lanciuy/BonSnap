import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { motion } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  format?: (val: number) => string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ 
  value, 
  format = (val) => Math.round(val).toString(),
  className = "" 
}) => {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const prevValue = useRef(0);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const controls = animate(prevValue.current, value, {
      duration: 1,
      ease: "easeOut",
      onUpdate: (latest) => {
        if (node) {
          node.textContent = format(latest);
        }
      }
    });

    prevValue.current = value;
    return () => controls.stop();
  }, [value, format]);

  return <span ref={nodeRef} className={className}>{format(prevValue.current)}</span>;
};
