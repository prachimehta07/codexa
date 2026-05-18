import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Code2, Trophy, Clock, Target } from "lucide-react";
import SectionWrapper from "../../components/ui/SectionWrapper.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import Button from "../../components/ui/Button.jsx";
import api from "../../api/axios.js";
import useAuthStore from "../../store/authStore.js";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [todayProblem, setTodayProblem] = useState(null);
  const [stats, setStats] = useState({ solved: 0, averageMs: 0 });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [historyRes, problemRes] = await Promise.all([
          api.get('/users/history'),
          api.get('/problems/today') 
        ]);
        
        setHistory(historyRes.data || []);
        if (problemRes.data) {
          setTodayProblem(problemRes.data);
        }
        
        // Calculate basic stats
        const solved = (historyRes.data || []).filter(h => h.solved).length;
        setStats(prev => ({ ...prev, solved }));
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      }
    };
    
    fetchDashboardData();
  }, []);

  return (
    <SectionWrapper title={`Welcome back, ${user?.name}`} subtitle="Ready to optimize today's algorithm?">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Main Column - Today's Problem */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard glowIntensity="medium" className="border-primary-500/30">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Target className="text-primary-400" />
                Problem of the Day
              </h3>
              <span className="text-sm px-3 py-1 bg-primary-500/10 text-primary-300 rounded-full border border-primary-500/20">
                {new Date().toLocaleDateString()}
              </span>
            </div>
            
            {todayProblem ? (
              <div>
                <h4 className="text-xl text-white font-semibold mb-2">{todayProblem.title}</h4>
                <p className="text-gray-400 mb-6 line-clamp-3">
                  {todayProblem.description || "Solve the daily challenge to maintain your streak and climb the leaderboard."}
                </p>
                <div className="flex gap-4">
                  <Button 
                    onClick={() => navigate(`/app/problems/${todayProblem._id}/solve`)}
                    icon={Play}
                  >
                    Solve Now
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center bg-white/5 rounded-xl border border-white/5 border-dashed">
                <Code2 className="mx-auto h-12 w-12 text-gray-500 mb-3" />
                <p className="text-gray-400">Loading today's challenge...</p>
              </div>
            )}
          </GlassCard>

          <GlassCard>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Clock className="text-gray-400" />
              Recent Submissions
            </h3>
            {history.length > 0 ? (
              <div className="space-y-3">
                {history.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors">
                    <div>
                      <h5 className="font-medium text-gray-200">{item.problemTitle || "Algorithmic Challenge"}</h5>
                      <span className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString()}</span>
                    </div>
                    {item.solved ? (
                      <span className="text-xs font-mono px-2 py-1 bg-green-500/10 text-green-400 rounded border border-green-500/20">Accepted</span>
                    ) : (
                      <span className="text-xs font-mono px-2 py-1 bg-red-500/10 text-red-400 rounded border border-red-500/20">Pending</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">No recent submissions found.</p>
            )}
          </GlassCard>
        </div>

        {/* Sidebar - Stats */}
        <div className="space-y-6">
          <GlassCard className="text-center p-8">
            <Trophy className="w-12 h-12 mx-auto text-amber-400 mb-4 drop-shadow-[0_0_15px_rgba(251,191,36,0.3)]" />
            <div className="text-4xl font-bold text-white mb-2">{stats.solved}</div>
            <div className="text-sm text-gray-400 uppercase tracking-wider font-semibold">Total Solved</div>
          </GlassCard>

          <GlassCard className="border-accent-500/20">
            <h4 className="font-semibold text-white mb-4">Your Ranking</h4>
            <div className="p-4 bg-accent-500/10 rounded-xl border border-accent-500/20 text-center">
              <div className="text-sm text-accent-300 font-mono mb-1">Time Complexity Focus</div>
              <p className="text-xs text-gray-400">Keep solving daily challenges optimally to establish your global execution ranking.</p>
            </div>
            <Button 
              variant="outline" 
              fullWidth 
              className="mt-4 border-accent-500/50 text-accent-400 hover:bg-accent-500/10"
              onClick={() => navigate('/leaderboard')}
            >
              View Global Leaderboard
            </Button>
          </GlassCard>
        </div>

      </div>
    </SectionWrapper>
  );
};

export default Dashboard;
