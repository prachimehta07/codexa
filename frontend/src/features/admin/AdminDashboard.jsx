import React, { useEffect, useState } from "react";
import SectionWrapper from "../../components/ui/SectionWrapper.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import Button from "../../components/ui/Button.jsx";
import { Activity, Users, Code, Server, Plus, Settings } from "lucide-react";
import useAuthStore from "../../store/authStore.js";
import api from "../../api/axios.js";

const AdminDashboard = () => {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProblems: 0,
    totalSubmissions: 0,
    todaySubmissions: 0
  });

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        if (data.success) {
           setStats(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch admin stats", error);
      }
    };
    fetchAdminStats();
  }, []);

  const adminCards = [
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-500/20" },
    { title: "Active Problems", value: stats.totalProblems, icon: Code, color: "text-green-400", bg: "bg-green-400/10", border: "border-green-500/20" },
    { title: "Total Submissions", value: stats.totalSubmissions, icon: Activity, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-500/20" },
    { title: "Today", value: stats.todaySubmissions, icon: Server, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-500/20" }
  ];

  return (
    <SectionWrapper title="Admin Control Center" subtitle={`Logged in securely as ${user?.name} (Root)`}>
      
      {/* Top Stats Row */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {adminCards.map((card, idx) => (
          <GlassCard key={idx} className={`p-6 border ${card.border}`}>
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg ${card.bg}`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
            <h4 className="text-3xl font-bold text-white mb-1">{card.value}</h4>
            <p className="text-sm text-gray-400 font-medium">{card.title}</p>
          </GlassCard>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Panel */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Manage Daily Problems</h3>
              <Button size="sm" icon={Plus}>Create New</Button>
            </div>
            <div className="bg-black/20 rounded-xl border border-white/5 overflow-hidden">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-white/5 text-xs uppercase text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="px-4 py-3 font-medium">Problem</th>
                    <th className="px-4 py-3 font-medium">Difficulty</th>
                    <th className="px-4 py-3 font-medium">Scheduled Date</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[1, 2, 3].map((_, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-4 font-medium text-gray-200">Optimize Network Flow {i + 1}</td>
                      <td className="px-4 py-4">
                        <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded text-xs border border-red-500/20">Hard</span>
                      </td>
                      <td className="px-4 py-4 font-mono text-gray-400">2026-04-{10 + i}</td>
                      <td className="px-4 py-4 text-right">
                        <button className="text-primary-400 hover:text-primary-300 text-xs font-semibold mr-3">Edit</button>
                        <button className="text-red-400 hover:text-red-300 text-xs font-semibold">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          <GlassCard className="border-primary-500/20">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="text-gray-400" size={20} />
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Button fullWidth variant="secondary" className="justify-start">Run Complexity Analysis Job</Button>
              <Button fullWidth variant="secondary" className="justify-start">Clear Leaderboard Cache</Button>
              <Button fullWidth variant="danger" className="justify-start border-red-500/20">Force Disconnect Users</Button>
            </div>
          </GlassCard>
        </div>
      </div>

    </SectionWrapper>
  );
};

export default AdminDashboard;
