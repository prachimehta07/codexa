import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/format.js';

const GlassCard = ({ children, className, hoverEffect = false, glowIntensity = 'small', ...props }) => {
  const glowClasses = {
    none: '',
    small: 'hover:shadow-[0_0_15px_rgba(99,102,241,0.15)]',
    medium: 'hover:shadow-[0_0_25px_rgba(99,102,241,0.25)] hover:border-primary-500/30',
    large: 'hover:shadow-[0_0_40px_rgba(99,102,241,0.2)] hover:border-primary-500/40',
  };

  const Component = hoverEffect ? motion.div : 'div';
  const animationProps = hoverEffect ? {
    whileHover: { y: -5, transition: { duration: 0.2 } }
  } : {};

  return (
    <Component
      className={cn(
        'glass rounded-2xl p-6 relative overflow-hidden group',
        hoverEffect ? 'transition-all duration-300' : '',
        glowClasses[glowIntensity],
        className
      )}
      {...animationProps}
      {...props}
    >
      {/* Subtle top inner highlight */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      {children}
    </Component>
  );
};

export default GlassCard;
