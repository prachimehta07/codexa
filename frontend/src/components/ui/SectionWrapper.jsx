import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/format.js';

const SectionWrapper = ({ children, id, className, title, subtitle }) => {
  return (
    <section id={id} className={cn("py-24 relative", className)}>
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        {(title || subtitle) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left mb-16"
          >
            {title && (
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-lg text-gray-400 max-w-2xl">
                {subtitle}
              </p>
            )}
          </motion.div>
        )}
        
        {children}
      </div>
    </section>
  );
};

export default SectionWrapper;
