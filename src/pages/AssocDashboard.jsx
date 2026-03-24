import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { format, formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import StatCard from '../components/StatCard'
import Loading from '../components/Loading'
import MeetModal from '../components/MeetModal'
import { Phone, MapPin, Calendar, CheckCircle, Clock, X, DollarSign, CreditCard, Flame, ClipboardList } from 'lucide-react'

const AVAIL_NOTICE = {
  LUNCH: 'You are on Lunch Break. Hot leads assigned during this time will appear here when you return.',
  MEETING: 'You are In a Meeting.',
  BREAK: 'On a short break.',
  AWAY: 'Marked Away.'
}

// MeetModal removed - imported from components

export default function AssocDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [leads, setLeads] = useState([])
  const [meetings, setMeets] = useState([])
  const [tab, setTab] = useState('PENDING')
  const [meetLead, setMeetLead] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 10000)
    return () => clearInterval(interval)
  }, [])

  async function fetchAll() {
    try {
      const [lr, mr] = await Promise.all([
        api.get('/leads'),
        api.get('/users/meetings')
      ])
      const hotLeads = lr.data.filter(l => l.status === "HOT")
      setLeads(hotLeads)
      setMeets(mr.data)
    } catch {
      toast.error("Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  const byTab = {
    PENDING: leads.filter(l => !l.assocStatus),
    SITEVISIT: leads.filter(l => l.assocStatus === 'SITEVISIT'),
    INTERESTED: leads.filter(l => l.assocStatus === 'INTERESTED'),
    BOOKED: leads.filter(l => l.assocStatus === 'BOOKED'),
    COLD: leads.filter(l => l.assocStatus === 'COLD'),
  }

  const current = byTab[tab] || []
  const isAway = user?.availability && user.availability !== 'AVAILABLE'

  const outcomeColors = {
    SITEVISIT: '#f59e0b',
    INTERESTED: '#38bdf8',
    BOOKED: '#10b981',
    COLD: '#94a3b8',
    FOLLOWUP: '#6366f1'
  }

  if (loading) return <Loading text="Updating meeting dashboard..." />;

  return (
    <div className="pb-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Hot Leads Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time high-intent leads auto-assigned to you
          </p>
        </div>
      </div>

      {isAway && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-8 flex items-center gap-4 text-sm text-amber-400 animate-pulse">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-lg">💡</div>
          <div className="font-medium">{AVAIL_NOTICE[user.availability]}</div>
        </div>
      )}

      {/* STATS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-8">
        <StatCard label="Hot Leads" value={leads.length} gradient="linear-gradient(135deg,#f43f5e,#fb923c)" icon={<Flame size={16} />} filterType="HOT" />
        <StatCard label="Meetings" value={meetings.length} gradient="linear-gradient(135deg,#6366f1,#a78bfa)" icon={<Calendar size={16} />} filterType="all" />
        <StatCard label="Site Visits" value={leads.filter(l => l.assocStatus === 'SITEVISIT').length} gradient="linear-gradient(135deg,#f59e0b,#fde68a)" icon={<MapPin size={16} />} filterType="SITEVISIT" />
        <StatCard label="SV Target%" value={`${leads.length ? ((leads.filter(l => l.assocStatus === 'SITEVISIT').length / leads.length) * 100).toFixed(2) : 0}%`} gradient="linear-gradient(135deg,#34d399,#10b981)" icon={<CheckCircle size={16} />} filterType="SITEVISIT" />
        <StatCard label="Bookings" value={meetings.filter(m => m.bookingStatus === "BOOKED").length} gradient="linear-gradient(135deg,#10b981,#34d399)" icon={<DollarSign size={16} />} filterType="BOOKED" />
        <StatCard label="Payments" value={meetings.filter(m => m.bookingStatus === "PAYMENT_PENDING").length} gradient="linear-gradient(135deg,#f59e0b,#fbbf24)" icon={<CreditCard size={16} />} filterType="PAYMENT_PENDING" />
        <StatCard label="Followups" value={leads.filter(l => l.assocStatus === 'FOLLOWUP').length} gradient="linear-gradient(135deg,#6366f1,#818cf8)" icon={<Clock size={16} />} onClick={() => navigate('/associate/followups')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PIPELINE & CHARTS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card border-blue-500/10">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <ClipboardList size={14} className="text-blue-400" /> Hot Lead Pipeline
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {['SITEVISIT', 'INTERESTED', 'BOOKED', 'COLD'].map(s => {
                const ls = leads.filter(l => l.assocStatus === s || (s === 'COLD' && (!l.assocStatus || l.assocStatus === 'COLD')));
                const colors = { SITEVISIT: "text-amber-400", INTERESTED: "text-sky-400", BOOKED: "text-emerald-400", COLD: "text-slate-400" };
                return (
                  <div
                    key={s}
                    className="bg-s2/40 border border-border/50 rounded-2xl p-4 flex flex-col group hover:bg-s2/60 transition-all cursor-pointer"
                    onClick={() => navigate(`/associate/leads?status=${s}`)}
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
              <CheckCircle size={14} className="text-purple-400" /> Outcome Distribution
            </h2>
            <div className="space-y-4">
              {['SITEVISIT', 'INTERESTED', 'BOOKED', 'COLD'].map(s => {
                const count = leads.filter(l => l.assocStatus === s || (s === 'COLD' && (!l.assocStatus || l.assocStatus === 'COLD'))).length;
                const pct = leads.length ? (count / leads.length) * 100 : 0;
                const bgs = { SITEVISIT: "bg-amber-500", INTERESTED: "bg-sky-500", BOOKED: "bg-emerald-500", COLD: "bg-slate-500" };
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

        {/* RECENT MEETINGS PANEL */}
        <div className="card h-fit border-blue-500/10 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Calendar size={14} className="text-blue-400" /> Recent Meetings ({meetings.length})
            </h2>
          </div>

          <div className="max-h-[600px] overflow-y-auto pr-1 space-y-3 custom-scrollbar">
            {meetings.length > 0 ? meetings.map(m => (
              <div key={m.id}
                className="rounded-2xl border border-border bg-s2/40 p-4 transition-all hover:bg-s2/60 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-current opacity-[0.02] -mr-8 -mt-8 rounded-full" style={{ color: outcomeColors[m.outcome] }} />

                <div className="flex items-center justify-between mb-2">
                  <div className="font-black text-slate-200 text-sm truncate pr-2">
                    {m.lead?.name || 'Unknown Lead'}
                  </div>
                  <div className="text-[9px] font-black px-1.5 py-0.5 rounded border uppercase" style={{ color: outcomeColors[m.outcome], borderColor: outcomeColors[m.outcome] + '30', background: outcomeColors[m.outcome] + '10' }}>
                    {m.outcome}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                  <Clock size={10} />
                  {m.meetingDate
                    ? format(new Date(m.meetingDate), 'dd MMM yyyy · hh:mm a')
                    : 'Date not set'}
                </div>

                {m.notes && (
                  <div className="text-[11px] text-slate-400 mt-3 pt-3 border-t border-border/50 line-clamp-2 italic">
                    {m.notes}
                  </div>
                )}
              </div>
            )) : (
              <div className="py-10 text-center opacity-30">
                <div className="text-2xl mb-2">📅</div>
                <div className="text-xs font-bold">No meetings logged yet</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {meetLead && (
        <MeetModal
          lead={meetLead}
          onClose={() => setMeetLead(null)}
          onSaved={() => {
            setMeetLead(null)
            fetchAll()
          }}
        />
      )}
    </div>
  )
}