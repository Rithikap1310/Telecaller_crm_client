import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import Loading from '../components/Loading'
import { format, subDays, startOfMonth } from 'date-fns'

const PERIODS = [
  { key: 'day', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'custom', label: 'Custom Range' },
]

function rateCls(r) {
  return r >= 30
    ? 'bg-emerald-500/10 text-emerald-400'
    : r >= 15
      ? 'bg-amber-500/10 text-amber-400'
      : 'bg-red-500/10 text-red-400'
}

export default function PerformancePage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const isTC = user?.role === 'TELECALLER'
  const isAssoc = user?.role === 'ASSOCIATE'

  const today = format(new Date(), 'yyyy-MM-dd')

  const [period, setPeriod] = useState('month')
  const [from, setFrom] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'))
  const [to, setTo] = useState(today)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")

  function applyPeriod(p) {
    setPeriod(p)
    const t = today
    if (p === 'day') { setFrom(t); setTo(t) }
    if (p === 'week') { setFrom(format(subDays(new Date(), 6), 'yyyy-MM-dd')); setTo(t) }
    if (p === 'month') { setFrom(format(startOfMonth(new Date()), 'yyyy-MM-dd')); setTo(t) }
  }

  useEffect(() => {
    fetchPerf()
  }, [from, to])

  if (loading) return <Loading text="Aggregating performance metrics..." />;

  async function fetchPerf() {
    setLoading(true)
    try {
      const res = await api.get('/stats/performance', {
        params: { from, to }
      })
      setData(res.data)
    } catch { }
    finally {
      setLoading(false)
    }
  }

  const total = data?.telecallers?.reduce((s, t) => s + t.total, 0) || 0
  const totalHot = data?.telecallers?.reduce((s, t) => s + t.hot, 0) || 0
  const totalSV = data?.associates?.reduce((s, a) => s + a.sitevisits, 0) || 0

  const convRate = total > 0 ? ((totalSV / total) * 100).toFixed(1) : '0.0'
  const hotRate = total > 0 ? ((totalHot / total) * 100).toFixed(1) : '0.0'

  const filteredTC = data?.telecallers?.filter(tc =>
    tc.name.toLowerCase().includes(search.toLowerCase()) ||
    tc.id?.toLowerCase().includes(search.toLowerCase())
  ) || []

  const filteredAS = data?.associates?.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.id?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div className="pb-10">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight">Performance & Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">Conversion rates, daily & monthly breakdowns</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="relative flex-1 sm:w-48">
            <input
              placeholder="Search name / id..."
              className="input pr-8 text-xs h-10"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs">🔍</div>
          </div>

          {period === 'custom' && (
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="label text-[10px]">From</label>
                <input type="date" className="input text-xs h-10 w-full" value={from} onChange={e => setFrom(e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="label text-[10px]">To</label>
                <input type="date" className="input text-xs h-10 w-full" value={to} onChange={e => setTo(e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PERIOD BUTTONS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 custom-scrollbar">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => applyPeriod(p.key)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${period === p.key
              ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
              : 'bg-s2 text-slate-400 border-border hover:border-blue-500/30'}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          ['Leads in Period', total, 'from-blue-500 to-indigo-500'],
          ['Hot Rate', hotRate + '%', 'from-rose-500 to-orange-400'],
          ['Conversion Rate', convRate + '%', 'from-emerald-500 to-teal-400'],
          ['Site Visits', totalSV, 'from-amber-500 to-yellow-400'],
        ].map(([lbl, val, gr]) => (
          <div key={lbl} className="card relative overflow-hidden p-6">
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gr}`} />
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{lbl}</div>
            <div className="text-3xl font-black">{loading ? '...' : val}</div>
            <div className="text-[10px] text-slate-600 mt-2 font-mono">{from} → {to}</div>
          </div>
        ))}
      </div>

      {/* TELECALLER PERFORMANCE */}
      {(isAdmin || isTC) && (
        <div className="card mb-8 overflow-hidden">
          <div className="text-sm font-bold mb-4 flex items-center gap-2 p-1">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-xs">🎧</span>
            Telecaller Performance
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            {loading ? (
              <div className="text-slate-500 text-sm py-12 text-center">Loading Performance Data...</div>
            ) : filteredTC.length ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Assigned', 'Hot', 'Warm', 'Cold', 'Hot Rate'].map(h =>
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredTC.map(tc => (
                    <tr key={tc.id} className="border-b border-border/30 hover:bg-s2/40 transition-colors">
                      <td className="px-4 py-4 font-bold text-slate-200">{tc.name}</td>
                      <td className="px-4 py-4">{tc.total}</td>
                      <td className="px-4 py-4 text-rose-400 font-bold">{tc.hot}</td>
                      <td className="px-4 py-4 text-amber-400 font-bold">{tc.warm}</td>
                      <td className="px-4 py-4 text-slate-400">{tc.cold}</td>
                      <td className="px-4 py-4 min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-lg border flex-shrink-0 ${rateCls(parseFloat(tc.hotRate))} border-current/10`}>
                            {tc.hotRate}%
                          </span>
                          <div className="flex-1 h-1.5 bg-s3 rounded-full overflow-hidden hidden sm:block">
                            <div className="h-full bg-blue-500 transition-all" style={{ width: `${Math.min(parseFloat(tc.hotRate), 100)}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-slate-500 text-sm py-12 text-center">No data available for the selected period</div>
            )}
          </div>
        </div>
      )}

      {/* ASSOCIATE PERFORMANCE */}
      {(isAdmin || isAssoc) && (
        <div className="card overflow-hidden">
          <div className="text-sm font-bold mb-4 flex items-center gap-2 p-1">
            <span className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-xs">🤝</span>
            Associate Performance
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            {loading ? (
              <div className="text-slate-500 text-sm py-12 text-center">Loading Performance Data...</div>
            ) : filteredAS.length ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Hot Leads', 'Site Visits', 'Interested', 'SV Rate'].map(h =>
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredAS.map(a => (
                    <tr key={a.id} className="border-b border-border/30 hover:bg-s2/40 transition-colors">
                      <td className="px-4 py-4 font-bold text-slate-200">{a.name}</td>
                      <td className="px-4 py-4">{a.total}</td>
                      <td className="px-4 py-4 text-amber-400 font-bold">{a.sitevisits}</td>
                      <td className="px-4 py-4 text-sky-400">{a.interested}</td>
                      <td className="px-4 py-4 min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-lg border flex-shrink-0 ${rateCls(parseFloat(a.svRate) * 1.5)} border-current/10`}>
                            {a.svRate}%
                          </span>
                          <div className="flex-1 h-1.5 bg-s3 rounded-full overflow-hidden hidden sm:block">
                            <div className="h-full bg-amber-500 transition-all" style={{ width: `${Math.min(parseFloat(a.svRate), 100)}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-slate-500 text-sm py-12 text-center">No data available for the selected period</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}