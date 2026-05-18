import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SectionWrapper from "../../components/ui/SectionWrapper.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import { Trophy, ArrowUp, ArrowDown, Activity } from "lucide-react";
import { motion } from "framer-motion";
import api from "../../api/axios.js";

const StatsBar = () => {
  const [topUsers, setTopUsers] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get("/leaderboard");
        setTopUsers(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch (error) {
        console.error("Failed to load leaderboard preview", error);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <SectionWrapper id="stats" className="bg-black/40">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard className="border-amber-500/20">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Trophy className="text-amber-400 w-6 h-6" />
                Global Leaderboard
              </span>
              <Link
                to="/leaderboard"
                className="text-sm font-medium text-gray-400 bg-white/5 px-3 py-1 rounded-full cursor-pointer hover:bg-white/10 transition-colors"
              >
                View All
              </Link>
            </h3>

            <div className="space-y-3">
              {topUsers.length === 0 ? (
                <div className="rounded-xl border border-white/5 p-4 text-sm text-gray-400">
                  No leaderboard data yet. Submit a solution to get ranked.
                </div>
              ) : (
                topUsers.map((user, idx) => (
                  <div key={user.userId || idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                    <div className="flex items-center gap-4">
                      <span className={`font-mono font-bold text-lg w-6 ${idx === 0 ? "text-amber-400" : idx === 1 ? "text-gray-300" : "text-amber-700"}`}>
                        #{user.rank || idx + 1}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-gray-200 font-medium">{user.name || "Unknown"}</span>
                        <span className="text-xs text-gray-500">Solved: {user.solvedProblems ?? 0}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                        {user.avgExecutionTime ?? "-"}ms
                      </span>
                      {idx === 0 && <ArrowUp className="w-4 h-4 text-green-500" />}
                      {idx === 1 && <Activity className="w-4 h-4 text-gray-500" />}
                      {idx === 2 && <ArrowDown className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="flex justify-between items-center text-sm p-3 bg-primary-500/10 rounded-xl border border-primary-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-primary-400">#42</span>
                  <span className="text-primary-200 font-semibold">You (Unoptimized)</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-red-400 font-mono">152ms</span>
                  <span className="text-gray-500 line-through decoration-red-500/50">O(n²)</span>
                </div>
              </div>
            </div>

          </GlassCard>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, x: 20 }}
           whileInView={{ opacity: 1, x: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-4xl font-bold tracking-tight text-white mb-6">
            Compete, but on what matters.
          </h2>
          <p className="text-lg text-gray-400 mb-8 leading-relaxed">
            While standard platforms track how many problems you solved, Codexa tracks how well you solved them. Our metrics prioritize true algorithm efficiency over line count or arbitrary benchmarks.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center gap-3 text-gray-300">
              <div className="w-2 h-2 rounded-full bg-primary-500"></div>
              True Big O validation
            </li>
            <li className="flex items-center gap-3 text-gray-300">
              <div className="w-2 h-2 rounded-full bg-accent-500"></div>
              Rankings driven by empirical execution
            </li>
            <li className="flex items-center gap-3 text-gray-300">
              <div className="w-2 h-2 rounded-full bg-pink-500"></div>
              Granular memory profiling
            </li>
            <li className="flex items-center gap-3 text-gray-300">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              Anti-cheat heuristics detecting pre-computing
            </li>
          </ul>
        </motion.div>

      </div>
    </SectionWrapper>
  );
};

export default StatsBar;
