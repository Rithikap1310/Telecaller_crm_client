import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StatCard from "../components/StatCard";
import api from "../lib/api";
import Loading from "../components/Loading";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { Users, Flame, Thermometer, Handshake, DollarSign, Inbox, Snowflake, HelpCircle, Clock, CreditCard, Calendar, TrendingUp, AlertCircle, Activity, ChevronRight, ClipboardList, CheckCircle } from 'lucide-react'

const AVAIL_CFG = {
  AVAILABLE: { label: "Available", dot: "#10b981", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  LUNCH: { label: "Lunch", dot: "#f59e0b", bg: "bg-amber-500/10", text: "text-amber-400" },
  MEETING: { label: "In Meeting", dot: "#6366f1", bg: "bg-indigo-500/10", text: "text-indigo-400" },
  BREAK: { label: "Short Break", dot: "#38bdf8", bg: "bg-sky-500/10", text: "text-sky-400" },
  AWAY: { label: "Away", dot: "#94a3b8", bg: "bg-slate-500/10", text: "text-slate-400" },
  OFFLINE: { label: "Offline", dot: "#475569", bg: "bg-slate-800/50", text: "text-slate-500" },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [acts, setActs] = useState([]);
  const [leads, setLeads] = useState([]);
  const [limit, setLimit] = useState(20);
  const [leaderboard, setLeaderboard] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        await Promise.all([
          api.get("/stats/dashboard").then(r => setStats(r.data)),
          api.get("/users").then(r => setUsers(r.data)),
          api.get("/users/activities").then(r => setActs(r.data)),
          api.get("/leads", { params: { status: "all" } }).then(r => setLeads(r.data)),
          api.get("/stats/leaderboard").then(r => setLeaderboard(r.data)),
          api.get("/stats/insights").then(r => setInsights(r.data))
        ]);
      } catch (err) {
        console.error("Dashboard load error", err);
      } finally {
        setLoading(false);
      }
    }

    function loadUsers() {
      api.get("/users").then(r => setUsers(r.data));
    }

    loadDashboard();
    window.addEventListener("refresh-dashboard", loadDashboard);
    window.addEventListener("refresh-team", loadUsers);

    return () => {
      window.removeEventListener("refresh-dashboard", loadDashboard);
      window.removeEventListener("refresh-team", loadUsers);
    };
  }, []);



  // Reminder System for 'LATER' Leads
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      leads.forEach(lead => {
        if (lead.status === 'LATER' && lead.callLogs && lead.callLogs.length > 0) {
          const latestLog = lead.callLogs[0];
          if (latestLog?.callbackAt) {
            const cbDate = new Date(latestLog.callbackAt);
            const diffMs = cbDate - now;
            const diffMins = Math.floor(diffMs / 60000);

            // Show reminder at exactly 10 minutes and 5 minutes before
            if (diffMins === 10 || diffMins === 5) {
              import('react-hot-toast').then(mod => {
                mod.default(`⏰ Reminder: Call ${lead.name} in ${diffMins} minutes!`, {
                  icon: '⏰',
                  duration: 8000,
                  style: { background: '#1e293b', color: '#a78bfa', border: '1px solid #8b5cf6' }
                });
              });
            }
          }
        }
      });
    };

    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [leads]);


  const tcs = users.filter(u => u.role === "TELECALLER");
  const assocs = users.filter(u => u.role === "ASSOCIATE");
  const pipeStatuses = ["NEW", "WARM", "HOT", "COLD"];
  const pipeColors = {
    NEW: "text-emerald-400",
    WARM: "text-amber-400",
    HOT: "text-rose-400",
  };

  if (loading) return <Loading text="wait a while its loading..." />;

  return (
    <div className="pb-10">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Executive Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time performance metrics and lead distribution</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate("/upload")} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2">
            <Inbox size={18} /> Upload Leads
          </button>
          <button onClick={() => navigate("/leads")} className="px-5 py-2.5 rounded-xl bg-s2 border border-border text-slate-300 font-bold text-sm hover:text-white transition-all flex items-center gap-2">
            <ClipboardList size={18} /> All Leads
          </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-4">
        <StatCard label="Total Leads" value={stats?.total} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Users size={16} />} filterType="all" />
        <StatCard label="Hot Leads" value={stats?.hot} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Flame size={16} />} filterType="HOT" />
        <StatCard label="Warm Leads" value={stats?.warm} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Thermometer size={16} />} filterType="WARM" />
        <StatCard label="Site Visits" value={stats?.sitevisits} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Handshake size={16} />} filterType="SITEVISIT" />
        <StatCard label="Bookings" value={stats?.booked} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<DollarSign size={16} />} filterType="BOOKED" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="New Leads" value={stats?.new} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Inbox size={16} />} filterType="NEW" />
        <StatCard label="Cold Leads" value={stats?.cold} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Snowflake size={16} />} filterType="COLD" />
        <StatCard label="Unassigned" value={stats?.unassigned} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<HelpCircle size={16} />} filterType="unassigned" />
        <StatCard label="Follow-ups" value={stats?.totalFollowups} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<Clock size={16} />} onClick={() => navigate('/followups')} />
        <StatCard label="Pending Pay" value={stats?.paymentPending} gradient="linear-gradient(135deg,#60a5fa,#93c5fd)" icon={<CreditCard size={16} />} filterType="PAYMENT_PENDING" />
      </div>

      {/* INSIGHT BUTTONS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <TrendingUp size={18} />, label: "Top Telecaller", value: insights?.topTelecaller?.name || "—", color: "text-blue-400" },
          { icon: <CheckCircle size={18} />, label: "Best Conversion", value: insights?.bestAssociate?.name || "—", color: "text-emerald-400" },
          { icon: <TrendingUp size={18} />, label: "Weekly Growth", value: `${insights?.weeklyGrowth || 0}%`, color: "text-blue-400" },
          { icon: <AlertCircle size={18} />, label: "Uncontacted 24h", value: insights?.uncontacted || 0, color: "text-rose-400" },
        ].map((item, idx) => (
          <div key={idx} className="card group hover:scale-[1.02] transition-all bg-s1/30 backdrop-blur-sm border-white/5 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-s2 border border-border flex items-center justify-center text-blue-400 group-hover:bg-blue-500/10 transition-all">
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</div>
              <div className={`text-base font-black truncate mt-1 ${item.color}`}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* PIPELINE */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black flex items-center gap-2 uppercase tracking-wider">
              <Activity size={18} className="text-blue-400" /> Lead Pipeline
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {pipeStatuses.map(s => {
              const ls = leads.filter(l => l.status === s);
              return (
                <div
                  key={s}
                  className="bg-s2/40 border border-border/50 rounded-2xl p-4 flex flex-col group hover:bg-s2/60 transition-all cursor-pointer"
                  onClick={() => navigate(`/leads?status=${s}`)}
                >
                  <div className={`text-[11px] font-black uppercase tracking-widest mb-4 flex justify-between ${pipeColors[s]}`}>
                    <span>{s}</span>
                    <span className="bg-white/10 px-2 py-0.5 rounded-lg">{ls.length}</span>
                  </div>
                  <div className="flex-1 space-y-2">
                    {ls.slice(0, 3).map(l => (
                      <div key={l.id} className="bg-s1/50 border border-border/30 rounded-xl p-2.5">
                        <div className="text-xs font-bold text-slate-200 truncate">{l.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{l.phone}</div>
                      </div>
                    ))}
                    {ls.length > 3 && (
                      <div className="text-[9px] font-black text-slate-600 uppercase text-center pt-1">
                        +{ls.length - 3} more leads
                      </div>
                    )}
                    {ls.length === 0 && (
                      <div className="h-20 flex flex-col items-center justify-center opacity-20">
                        <div className="text-lg">📁</div>
                        <div className="text-[9px] font-black uppercase mt-1">Empty</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* LIVE ACTIVITY */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black flex items-center gap-2 uppercase tracking-wider">
              <Flame size={18} className="text-rose-400" /> Live Stream
            </h2>
          </div>
          <div className="max-h-[360px] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {acts.slice(0, 15).map(a => (
              <div key={a.id} className="relative pl-6 pb-3 border-l border-border/50 last:border-0 last:pb-0">
                <div className="absolute left-0 top-1.5 -translate-x-1/2 w-2 h-2 rounded-full ring-4 ring-[#0f172a]" style={{ background: a.color || '#3b82f6' }} />
                <div className="text-[11px] font-bold text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: a.text }} />
                <div className="text-[9px] text-slate-600 mt-1 font-black flex items-center gap-1.5 uppercase tracking-wider">
                  <Clock size={10} /> {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                </div>
              </div>
            ))}
            {!acts.length && <div className="text-center py-20 opacity-20 uppercase font-black text-xs">Waiting for events...</div>}
          </div>
        </div>
      </div>

      {/* PERFORMANCE RANKINGS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
        {/* TELECALLERS RANKING */}
        <div className="card bg-s1/50 border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black flex items-center gap-2 uppercase tracking-wider text-slate-200">
              Telecaller Rankings
            </h2>
            <div className="flex gap-2">
              <span className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20">TOP 10</span>
              <span className="px-2 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-[10px] font-black border border-rose-500/20">LEAST 10</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {/* Top 10 */}
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Top Performers</div>
              {stats?.rankings?.telecallers?.top10?.map((u, idx) => (
                <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-s2/40 border border-border/30 hover:bg-s2/60 transition-all">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${idx < 3 ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-500/10 text-slate-500'}`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-slate-200 truncate">{u.name}</div>
                    <div className="text-[10px] text-slate-500">{u.score} Conversions</div>
                  </div>
                </div>
              ))}
            </div>
            {/* Bottom 10 */}
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Least Performers</div>
              {stats?.rankings?.telecallers?.bottom10?.map((u, idx) => (
                <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-s2/40 border border-border/30 hover:bg-s2/60 transition-all">
                  <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center text-[10px] font-black">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <div className="text-[11px] font-bold text-slate-200 truncate">{u.name}</div>
                    <div className="text-[10px] text-slate-500">{u.score} Conversions</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ASSOCIATES RANKING */}
        <div className="card bg-s1/50 border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black flex items-center gap-2 uppercase tracking-wider text-slate-200">
              Associate Rankings
            </h2>
            <div className="flex gap-2">
              <span className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20">TOP 10</span>
              <span className="px-2 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-[10px] font-black border border-rose-500/20">LEAST 10</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {/* Top 10 */}
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Top Performers</div>
              {stats?.rankings?.associates?.top10?.map((u, idx) => (
                <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-s2/40 border border-border/30 hover:bg-s2/60 transition-all">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${idx < 3 ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-500/10 text-slate-500'}`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-slate-200 truncate">{u.name}</div>
                    <div className="text-[10px] text-slate-500">{u.score} Bookings</div>
                  </div>
                </div>
              ))}
            </div>
            {/* Bottom 10 */}
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Least Performers</div>
              {stats?.rankings?.associates?.bottom10?.map((u, idx) => (
                <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-s2/40 border border-border/30 hover:bg-s2/60 transition-all">
                  <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center text-[10px] font-black">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <div className="text-[11px] font-bold text-slate-200 truncate">{u.name}</div>
                    <div className="text-[10px] text-slate-500">{u.score} Bookings</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}