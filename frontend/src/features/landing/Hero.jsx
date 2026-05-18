import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import CodeBlock from "../../components/ui/CodeBlock.jsx";
import { ArrowRight, Code2, CheckCircle2 } from "lucide-react";

const Hero = () => {
  const navigate = useNavigate();
  const mockCode = `function search(nums, target) {
  let left = 0;
  let right = nums.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`;

  return (
    <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex items-center min-h-[90vh]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-hero-glow rounded-full blur-[120px] opacity-60 pointer-events-none"></div>
      
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-start"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-300 text-xs font-semibold tracking-wide uppercase mb-6 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
              Pioneering Code Analysis
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              Master the <br className="hidden lg:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400">Performance</span> Barrier
            </h1>
            <p className="text-sm uppercase tracking-[0.2em] text-primary-300/80 mb-4">
              Ship solutions that scale with confidence.
            </p>
            
            <p className="text-xl text-gray-400 mb-10 max-w-xl leading-relaxed">
              A personalized journey from good to perfect. Stop guessing why your solution is slow—compare visually against the top 10% optimized approaches with AI-driven insights.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto text-glow bg-gradient-to-r from-primary-600 to-primary-500 border-none group"
                onClick={() => navigate("/daily")}
              >
                Start Today's Challenge
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
                onClick={() => navigate("/app/archive")}
              >
                <Code2 size={20} />
                Explore Problems
              </Button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative lg:h-[500px] flex items-center justify-center w-full"
          >
            <div className="absolute inset-x-0 bottom-0 top-1/4 rounded-[40px] bg-gradient-to-t from-primary-900/40 to-transparent blur-3xl -z-10"></div>
            
            <div className="relative w-full max-w-lg mx-auto transform perspective-[1000px] hover:rotate-y-[-2deg] hover:rotate-x-[2deg] transition-all duration-700 ease-out">
              <div className="glass rounded-xl p-2 select-none border border-white/10 shadow-2xl shadow-primary-500/10 hover:shadow-primary-500/30 transition-shadow duration-500 bg-black/40 backdrop-blur-xl">
                <CodeBlock 
                  code={mockCode} 
                  language="javascript" 
                  title="BinarySearch.js (O(log n))" 
                  highlights={[3, 5, 6]}
                />
                
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1, type: 'spring' }}
                  className="absolute -right-6 -bottom-6 glass rounded-lg p-4 border border-green-500/20 shadow-lg shadow-green-500/10 flex items-center gap-3 bg-black/60 backdrop-blur-2xl"
                >
                  <div className="bg-green-500/20 p-2 rounded-full">
                    <CheckCircle2 className="text-green-400" size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Time Complexity</div>
                    <div className="text-white font-bold font-mono text-lg text-glow">O(log n)</div>
                  </div>
                </motion.div>
                
                <div className="absolute -top-4 -left-4 glass rounded-[8px] px-3 py-1.5 border border-primary-500/30 text-xs font-mono text-primary-300 shadow-xl bg-black/60 backdrop-blur-2xl">
                  Beats 99.8%
                </div>
              </div>
            </div>
          </motion.div>
          
        </div>
      </div>
    </div>
  );
};

export default Hero;
