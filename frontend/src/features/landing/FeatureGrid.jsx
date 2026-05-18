import React from 'react';
import SectionWrapper from '../../components/ui/SectionWrapper.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import { Timer, Brain, Split, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    title: 'Time Complexity Ranking',
    description: 'Stop treating all correct solutions equally. We rank based on actual O(n) performance scaling and practical memory usage.',
    icon: Timer,
    color: 'text-indigo-400',
    bg: 'bg-indigo-400/10'
  },
  {
    title: 'AI Code Explanation',
    description: 'Get concise, jargon-free explanations on why an optimized approach works better—tailored to your exact submission.',
    icon: Brain,
    color: 'text-purple-400',
    bg: 'bg-purple-400/10'
  },
  {
    title: 'Code Comparison',
    description: 'Automatically view your code side-by-side with top 10% submissions. See exactly which loops or structures changed.',
    icon: Split,
    color: 'text-pink-400',
    bg: 'bg-pink-400/10'
  },
  {
    title: 'Daily Challenges',
    description: 'Solve the problem of the day before midnight. Keep your streak alive and compete on the limited-time daily leaderboard.',
    icon: Calendar,
    color: 'text-amber-400',
    bg: 'bg-amber-400/10'
  }
];

const FeatureGrid = () => {
  return (
    <SectionWrapper 
      id="features"
      title="Beyond Simple Verification"
      subtitle="Standard platforms just tell you if it works. Codexa shows you how to make it perfect."
      className="bg-black/20"
    >
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
          >
            <GlassCard hoverEffect glowIntensity="medium" className="h-full group">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${feature.bg}`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-400 leading-relaxed text-sm">
                {feature.description}
              </p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
};

export default FeatureGrid;
