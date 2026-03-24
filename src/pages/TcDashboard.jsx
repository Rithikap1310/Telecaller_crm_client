import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import StatCard from '../components/StatCard'
import Loading from '../components/Loading'
import CallModal from '../components/CallModal'
import { Phone, MapPin, Mail, MessageSquare, Flame, Clock, ClipboardList, CheckCircle, X, ChevronRight } from 'lucide-react'

const TABS = ['ALL', 'NEW', 'HOT', 'WARM', 'COLD', 'LATER']

const STATUS_BADGE = {
  NEW: <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-500/20">NEW</span>,
  HOT: <span className="bg-rose-500/10 text-rose-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-rose-500/20">HOT</span>,
  WARM: <span className="bg-amber-500/10 text-amber-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-500/20">WARM</span>,
  COLD: <span className="bg-slate-500/10 text-slate-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-slate-500/20">COLD</span>,
  LATER: <span className="bg-purple-500/10 text-purple-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-purple-500/20">LATER</span>
}

const AVAIL_NOTICE = {
  LUNCH: 'You are on Lunch Break. Leads assigned during lunch will appear here when you return.',
  MEETING: 'You are In a Meeting. Your lead queue is waiting.',
  BREAK: 'You are on a Short Break.',
  AWAY: 'You are marked Away. Leads assigned will appear on your return.'
}

// CallModal removed - imported from components

export default function TcDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [leads, setLeads] = useState([])
  const [acts, setActs] = useState([])
  const [tab, setTab] = useState('ALL')
  const [callLead, setCallLead] = useState(null)
  const [loading, setLoading] = useState(true)
  const [todayCalls, setTodayCalls] = useState(0)

  useEffect(() => {
    fetchAll()

    // Real-time refresh listener
    const handleRefresh = () => fetchAll();
    window.addEventListener("refresh-dashboard", handleRefresh);

    const interval = setInterval(fetchAll, 8000)
    return () => {
      clearInterval(interval);
      window.removeEventListener("refresh-dashboard", handleRefresh);
    };
  }, [])

  async function fetchAll() {
    try {
      const [lr, ar, tr] = await Promise.all([
        api.get('/leads'),
        api.get('/users/activities'),
        api.get('/stats/today-calls')
      ])
      setLeads(lr.data)
      setActs(ar.data)
      setTodayCalls(tr.data.count)
    } catch {
      toast.error("Cloud sync failed")
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toDateString()
  // const todayCalls = leads.filter(l => l.status !== 'NEW' && new Date(l.updatedAt).toDateString() === today).length
  const filtered = tab === 'ALL' ? leads : leads.filter(l => l.status === tab)
  const isAway = user?.availability && user.availability !== 'AVAILABLE'

  if (loading) return <Loading text="Syncing your call queue..." />;

  return (
    <div className="pb-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Call Queue Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Hello {user?.name.split(' ')[0]}, you have {leads.length} leads in your workflow today.</p>
        </div>
      </div>

      {isAway && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-8 flex items-center gap-4 text-sm text-amber-400 animate-pulse">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-lg">⏸️</div>
          <div className="font-bold">{AVAIL_NOTICE[user.availability]}</div>
        </div>
      )}

      {/* KPI GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard label="Assigned Leads" value={leads.length} gradient="linear-gradient(135deg,#3b82f6,#6366f1)" icon={<ClipboardList size={16} />} filterType="all" />
        <StatCard label="Hot Status" value={leads.filter(l => l.status === 'HOT').length} gradient="linear-gradient(135deg,#f43f5e,#fb923c)" icon={<Flame size={16} />} filterType="HOT" />
        <StatCard label="Call Later" value={leads.filter(l => l.status === 'LATER').length} gradient="linear-gradient(135deg,#a78bfa,#6366f1)" icon={<Clock size={16} />} onClick={() => navigate('/tc/followups')} />
        <StatCard label="Done Today" value={todayCalls} gradient="linear-gradient(135deg,#10b981,#34d399)" icon={<Phone size={16} />} filterType="all" />
        <StatCard label="Hot Conv. Rate" value={`${leads.length ? ((leads.filter(l => l.status === 'HOT').length / leads.length) * 100).toFixed(2) : 0}%`} gradient="linear-gradient(135deg,#db2777,#f43f5e)" icon={<Flame size={16} />} filterType="HOT" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PIPELINE & CHARTS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card border-blue-500/10">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <ClipboardList size={14} className="text-blue-400" /> Lead Pipeline
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {['NEW', 'WARM', 'HOT', 'COLD'].map(s => {
                const ls = leads.filter(l => l.status === s);
                const colors = { NEW: "text-emerald-400", WARM: "text-amber-400", HOT: "text-rose-400", COLD: "text-sky-400" };
                return (
                  <div 
                    key={s} 
                    className="bg-s2/40 border border-border/50 rounded-2xl p-4 flex flex-col group hover:bg-s2/60 transition-all cursor-pointer"
                    onClick={() => navigate(`/tc/leads?status=${s}`)}
                  >
                    <div className={`text-[11px] font-black uppercase tracking-widest mb-4 flex justify-between ${colors[s]}`}>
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
                        <div className="h-16 flex flex-col items-center justify-center opacity-20">
                          <div className="text-[9px] font-black uppercase mt-1">Empty</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="card border-blue-500/10">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <CheckCircle size={14} className="text-purple-400" /> Distribution Breakdown
            </h2>
            <div className="space-y-4">
              {['HOT', 'WARM', 'COLD', 'NEW'].map(s => {
                const count = leads.filter(l => l.status === s).length;
                const pct = leads.length ? (count / leads.length) * 100 : 0;
                const bgs = { HOT: "bg-rose-500", WARM: "bg-amber-500", COLD: "bg-sky-500", NEW: "bg-emerald-500" };
                return (
                  <div key={s}>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-300">{s}</span>
                      <span className="text-slate-500">{count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 w-full bg-s2 rounded-full overflow-hidden">
                      <div className={`h-full ${bgs[s]} transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* FEED PANEL */}
        <div className="card h-fit border-blue-500/10 mb-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
            <MessageSquare size={14} /> Recent Activities
          </h2>

          <div className="max-h-[600px] overflow-y-auto pr-1 space-y-4 custom-scrollbar">
            {acts.length > 0 ? acts.slice(0, 15).map(a => (
              <div key={a.id} className="relative pl-5 pb-4 border-l border-border/60 last:border-0 last:pb-0">
                <div className="absolute left-0 top-0 -translate-x-1/2 w-2 h-2 rounded-full border-2 border-s1 shadow-[0_0_0_2px_rgba(255,255,255,0.1)]" style={{ backgroundColor: a.color || '#3b82f6' }} />
                <div className="text-[11px] text-slate-300 font-bold" dangerouslySetInnerHTML={{ __html: a.text }} />
                <div className="text-[9px] text-slate-600 mt-1 font-black flex items-center gap-1 uppercase">
                  <Clock size={10} /> {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                </div>
              </div>
            )) : (
              <div className="py-10 text-center opacity-30">
                <div className="text-xs font-bold uppercase tracking-widest">Quiet for now</div>
              </div>
            )}
          </div>

          <button
            onClick={fetchAll}
            className="w-full mt-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 border border-border hover:bg-s2 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            Sync Dashboard <ChevronRight size={10} />
          </button>
        </div>
      </div>

      {callLead && (
        <CallModal
          lead={callLead}
          onClose={() => setCallLead(null)}
          onSaved={() => {
            setCallLead(null)
            fetchAll()
          }}
        />
      )}
    </div>
  )
}