import React from 'react';
import SectionWrapper from '../../components/ui/SectionWrapper.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import { motion } from 'framer-motion';

const VisualPerformance = () => {
  // Generate a mock Github-style heatmap matrix 
  const weeks = 20;
  const days = 7;
  const matrix = Array.from({ length: days }, () => 
    Array.from({ length: weeks }, () => Math.random() > 0.7 ? Math.floor(Math.random() * 4) + 1 : 0)
  );

  const getColor = (level) => {
    switch(level) {
      case 1: return 'bg-indigo-900/40';
      case 2: return 'bg-indigo-700/60';
      case 3: return 'bg-indigo-500/80';
      case 4: return 'bg-indigo-400';
      default: return 'bg-white/5';
    }
  };

  return (
    <SectionWrapper 
      id="performance"
      title="Visualize Your Growth"
      subtitle="Track your consistency and monitor your performance curve as you learn to write increasingly optimized logic."
      className="relative overflow-hidden"
    >
      <div className="absolute right-0 top-1/2 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        
        {/* Heatmap Section */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <GlassCard glowIntensity="medium" className="p-8 border-indigo-500/20">
            <h4 className="text-white font-semibold mb-6 flex items-center justify-between">
              <span>Performance Graph</span>
              <span className="text-sm text-indigo-400">124 Problems Solved</span>
            </h4>
            
            <div className="flex gap-2 mb-4">
              {matrix.map((dayRow, rowIdx) => (
                <div key={rowIdx} className="flex flex-col gap-2">
                  {dayRow.map((level, colIdx) => (
                    <div 
                      key={colIdx} 
                      className={`w-4 h-4 rounded-sm transition-colors duration-300 hover:scale-125 hover:z-10 cursor-pointer ${getColor(level)}`}
                      title={`Level ${level} activity`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mt-6 text-sm text-gray-500">
              <span>Less</span>
              <div className="flex gap-1.5">
                {[0, 1, 2, 3, 4].map(l => (
                  <div key={l} className={`w-3 h-3 rounded-sm ${getColor(l)}`} />
                ))}
              </div>
              <span>More</span>
            </div>
          </GlassCard>
        </motion.div>

        {/* Complexity Cards */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GlassCard className="border-red-500/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[50px] group-hover:bg-red-500/10 transition-colors"></div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-red-400 uppercase tracking-widest">Before Codexa</span>
                <span className="text-xs text-gray-500">O(n²)</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-300 mb-1">Nested Loops</h4>
              <p className="text-sm text-gray-400">Double iteration causing performance timeouts on large datasets (10^5).</p>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <GlassCard className="border-green-500/20 bg-green-500/[0.02] relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-green-500/10 blur-[50px] group-hover:bg-green-500/20 transition-colors"></div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-green-400 uppercase tracking-widest">After Codexa</span>
                <span className="text-xs text-gray-500">O(n)</span>
              </div>
              <h4 className="text-2xl font-bold text-white mb-1">Hash Maps</h4>
              <p className="text-sm text-gray-400">Single pass dictionary lookup eliminating redundant checks. Lightning fast.</p>
            </GlassCard>
          </motion.div>
        </div>

      </div>
    </SectionWrapper>
  );
};

export default VisualPerformance;
