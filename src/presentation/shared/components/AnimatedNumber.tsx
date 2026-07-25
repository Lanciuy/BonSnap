import React, { useEffect, useRef } from 'react';
import anime from 'animejs';
import { motion } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  className?: string;
  format?: (val: number) => string;
  delay?: number;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ 
  value, 
  className = '', 
  format = (val) => val.toLocaleString('id-ID'),
  delay = 0 
}) => {
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    
    const animObject = { val: 0 };
    
    anime({
      targets: animObject,
      val: value,
      round: 1,
      easing: 'easeOutExpo',
      duration: 2000,
      delay: delay,
      update: function() {
        if (node) {
          node.innerHTML = format(animObject.val);
        }
      }
    });
  }, [value, format, delay]);

  return <motion.span ref={nodeRef} className={className}>0</motion.span>;
};
