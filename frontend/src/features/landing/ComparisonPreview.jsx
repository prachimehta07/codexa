import React from 'react';
import SectionWrapper from '../../components/ui/SectionWrapper.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import { Bot, ArrowRight, Network } from 'lucide-react';
import { motion } from 'framer-motion';

const SideBySideDiff = () => {
  const leftLines = [
    { num: 1, code: 'function twoSum(nums, target) {', type: 'normal' },
    { num: 2, code: '  // Nested loop checking every pair', type: 'normal' },
    { num: 3, code: '  for(let i = 0; i < nums.length; i++) {', type: 'normal' },
    { num: 4, code: '    for(let j = i+1; j < nums.length; j++) {', type: 'removed' },
    { num: 5, code: '      if(nums[i] + nums[j] === target) {', type: 'removed' },
    { num: 6, code: '        return [i, j];', type: 'removed' },
    { num: 7, code: '      }', type: 'removed' },
    { num: 8, code: '    }', type: 'removed' },
    { num: 9, code: '  }', type: 'normal' },
    { num: 10, code: '}', type: 'normal' }
  ];

  const rightLines = [
    { num: 1, code: 'function twoSum(nums, target) {', type: 'normal' },
    { num: 2, code: '  const map = new Map();', type: 'added' },
    { num: 3, code: '  for(let i = 0; i < nums.length; i++) {', type: 'normal' },
    { num: 4, code: '    const diff = target - nums[i];', type: 'added' },
    { num: 5, code: '    if(map.has(diff)) {', type: 'added' },
    { num: 6, code: '      return [map.get(diff), i];', type: 'added' },
    { num: 7, code: '    }', type: 'added' },
    { num: 8, code: '    map.set(nums[i], i);', type: 'added' },
    { num: 9, code: '  }', type: 'normal' },
    { num: 10, code: '}', type: 'normal' }
  ];

  // For side-by-side, we align lines. If one side has more lines, we might insert empty spaces, but here they are conveniently 10 lines each.
  
  return (
    <div className="w-full flex rounded-xl overflow-hidden border border-white/10 font-mono text-sm shadow-2xl bg-[#0d1117] text-gray-300">
      {/* Left Pane */}
      <div className="w-1/2 flex flex-col border-r border-white/10">
        <div className="bg-black/40 px-4 py-2 border-b border-white/5 flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider font-semibold">
          Your Submission (Timeout O(N²))
        </div>
        <div className="overflow-x-auto p-2">
          <pre>
            {leftLines.map((line, idx) => (
              <div key={idx} className={`flex ${line.type === 'removed' ? 'bg-red-500/10' : ''}`}>
                <span className="w-8 flex-shrink-0 text-right pr-2 text-gray-600 select-none border-r border-white/5 mr-4">{line.num}</span>
                <span className={`whitespace-pre ${line.type === 'removed' ? 'text-red-300' : ''}`}>
                  {line.type === 'removed' ? '- ' : '  '}
                  {line.code}
                </span>
              </div>
            ))}
          </pre>
        </div>
      </div>

      {/* Right Pane */}
      <div className="w-1/2 flex flex-col">
        <div className="bg-black/40 px-4 py-2 border-b border-white/5 flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider font-semibold">
          Top 10% Optimized (45ms O(N))
        </div>
        <div className="overflow-x-auto p-2">
          <pre>
            {rightLines.map((line, idx) => (
              <div key={idx} className={`flex ${line.type === 'added' ? 'bg-green-500/10' : ''}`}>
                <span className="w-8 flex-shrink-0 text-right pr-2 text-gray-600 select-none border-r border-white/5 mr-4">{line.num}</span>
                <span className={`whitespace-pre ${line.type === 'added' ? 'text-green-300' : ''}`}>
                  {line.type === 'added' ? '+ ' : '  '}
                  {line.code}
                </span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
};

const ComparisonPreview = () => {
  return (
    <SectionWrapper 
      id="comparison" 
      title="Side-by-Side Clarity"
      subtitle={'The exact moment "Aha!" happens. We place your code against the top 10% and highlight every structural difference.'}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="w-full mb-12"
      >
        <SideBySideDiff />
      </motion.div>

      {/* AI Explanation Box */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-3xl mx-auto"
      >
        <GlassCard className="border-accent-500/30 bg-accent-950/20 relative">
          <div className="absolute top-0 right-0 p-4">
            <Network className="text-accent-500/20 w-32 h-32 absolute -top-8 -right-8 pointer-events-none" />
          </div>
          
          <div className="flex gap-4 relative z-10">
            <div className="flex-shrink-0 mt-1">
              <div className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center border border-accent-500/40 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                <Bot className="text-accent-400 w-5 h-5" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                AI Insight Engine
                <span className="text-[10px] uppercase tracking-wider bg-accent-500/20 text-accent-300 px-2 py-0.5 rounded-full border border-accent-500/30">Auto-Generated</span>
              </h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                By switching from a nested loop to a <strong className="text-white">Hash Map (Map)</strong>, you only need to iterate through the array once. For every element, you store its complement (target - current) in the map. The next iterations simply perform an <strong className="text-white bg-white/10 px-1 py-0.5 rounded font-mono">O(1)</strong> lookup rather than an <strong className="text-white bg-white/10 px-1 py-0.5 rounded font-mono">O(n)</strong> scan.
              </p>
              
              <div className="mt-4 flex items-center gap-2 text-accent-400 text-sm font-medium hover:text-accent-300 cursor-pointer transition-colors group">
                View detailed complexity breakdown 
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

    </SectionWrapper>
  );
};

export default ComparisonPreview;
