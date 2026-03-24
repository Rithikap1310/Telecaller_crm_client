import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { X, Download, Filter } from 'lucide-react'
import api from '../lib/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const ASSOC_BADGE = {
  SITEVISIT: <span className="badge-sv">🏢 Site Visit</span>,
  INTERESTED: <span className="badge-int">⏳ Interested</span>,
  COLD: <span className="badge-cold">❄️ Cold</span>,
  BOOKED: <span className="badge-booked">💰 Booked</span>,
  PAYMENT_PENDING: <span className="badge-warm">💳 Pay Pending</span>,
}
const STATUS_BADGE = {
  NEW: <span className="badge-new">🟢 New</span>,
  HOT: <span className="badge-hot">🔴 Hot</span>,
  WARM: <span className="badge-warm">🟡 Warm</span>,
  COLD: <span className="badge-cold">🔵 Cold</span>,
  LATER: <span className="badge-later">🟣 Later</span>,
  BOOKED: <span className="badge-booked">💰 Booked</span>,
  PAYMENT_PENDING: <span className="badge-warm">💳 Pay Pending</span>,
}

export default function StatCard({ label, value, gradient, icon, filterType, onClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false)
  const [leads, setLeads] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [loading, setLoading] = useState(false)

  async function fetchLeads(f, t) {
    setLoading(true)
    try {
      let status = filterType

      if (filterType === "tc-hot" || filterType === "as-hot") status = "HOT"
      if (filterType === "tc-warm") status = "WARM"
      if (filterType === "tc-cold") status = "COLD"
      if (filterType === "tc-later") status = "LATER"
      if (filterType === "tc-all") status = "all"

      if (label && label.toLowerCase().includes('unassigned')) status = "unassigned"

      const params = { status: status || 'all' }
      if (label === "Done Today") params.today = "true"
      if (f) params.from = f
      if (t) params.to = t
      const res = await api.get('/leads', { params })
      setLeads(res.data)
    } catch { toast.error('Failed to load leads') }
    finally { setLoading(false) }
  }

  function handleOpen() {
    if (onClick) {
      onClick();
      return;
    }

    setOpen(true)
    fetchLeads('', '')
  }

  function handleFilter() { fetchLeads(from, to) }

  function downloadCSV() {
    if (!leads.length) { toast.error('No leads to download'); return }
    const headers = ['sl.no', 'Name', 'Phone', 'Email', 'Source', 'Location', 'Status', 'Telecaller', 'Associate', 'Assoc Status', 'Date Added']
    const rows = leads.map((l, i) => [
      i + 1, l.name, l.phone, l.email || '', `${l.source}${l.sourceDetail ? ' / ' + l.sourceDetail : ''}`,
      l.location || '', l.status, l.telecaller?.name || '', l.associate?.name || '',
      l.assocStatus || '', format(new Date(l.createdAt), 'dd MMM yyyy')
    ].map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = `leadflow_${filterType}_${from || 'all'}_${to || 'dates'}.csv`
    a.click()
    toast.success(`${leads.length} leads downloaded!`)
  }

  return (
    <>
      <div className="bg-s1 border border-border rounded-2xl p-4 sm:p-5 relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-blue-500/30 hover:shadow-2xl hover:shadow-black/60 group" onClick={handleOpen}>
        <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: gradient }} />
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">{label}</div>
        <div className="text-2xl sm:text-3xl font-black tracking-tight leading-none whitespace-nowrap">{value ?? '—'}</div>
        <div className="text-[9px] text-slate-600 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Click to view leads</div>
        <div className="absolute right-4 bottom-3 text-3xl opacity-30 group-hover:opacity-60 transition-opacity">{icon}</div>
        <div className="absolute bottom-3 right-4 text-[9px] text-slate-500 font-bold tracking-widest opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">VIEW LEADS ↗</div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="bg-s1 border border-bord2 rounded-3xl p-6 w-[92vw] max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold">{label} — View & Download</h2>
              <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>

            <div className="flex items-end gap-3 flex-wrap bg-s2 border border-border rounded-xl p-4 mb-4">
              <div><label className="label">From Date</label><input type="date" className="input w-36" value={from} onChange={e => setFrom(e.target.value)} /></div>
              <div><label className="label">To Date</label><input type="date" className="input w-36" value={to} onChange={e => setTo(e.target.value)} /></div>
              <button disabled={!from && !to}
                onClick={handleFilter} className="btn-primary mb-0.5"><Filter size={13} /> Filter</button>
              <button onClick={() => { setFrom(''); setTo(''); fetchLeads('', '') }} className="btn-secondary mb-0.5"><X size={13} /> Clear</button>
              <div className="ml-auto flex items-center gap-3">
                <span className="text-sm text-slate-400">Showing <strong className="text-white">{leads.length}</strong> leads</span>
                <button onClick={downloadCSV} className="btn-primary"><Download size={13} /> Download CSV</button>
              </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto flex-1 custom-scrollbar">
              {loading ? (
                <div className="text-center py-12 text-slate-500">Loading...</div>
              ) : leads.length ? (
                <table className="w-full text-sm border-collapse">
                  <thead><tr className="border-b border-border">
                    {['sl.no', 'Name', 'Phone', 'Email', 'Source', 'Location', 'Status', 'Telecaller', 'Assoc', 'Assoc Status', 'Added'].map(h =>
                      <th key={h} className="px-3 py-2 text-left text-[10.5px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    )}
                  </tr></thead>
                  <tbody>
                    {leads.map((l, i) => (
                      <tr key={l.id} className="border-b border-border/40 hover:bg-s2/50">
                        <td className="px-3 py-2.5 text-slate-500 text-xs">{i + 1}</td>
                        <td className="px-3 py-2.5 font-semibold">{l.name}</td>
                        <td className="px-3 py-2.5 font-mono text-xs">{l.phone}</td>
                        <td className="px-3 py-2.5 text-slate-400 text-xs">{l.email || '—'}</td>
                        <td className="px-3 py-2.5 text-slate-400 text-xs whitespace-nowrap">{l.source}{l.sourceDetail ? ' / ' + l.sourceDetail : ''}</td>
                        <td className="px-3 py-2.5 text-xs">{l.location || '—'}</td>
                        <td className="px-3 py-2.5">{STATUS_BADGE[l.status]}</td>
                        <td className="px-3 py-2.5 text-slate-400 text-xs">{l.telecaller?.name || '—'}</td>
                        <td className="px-3 py-2.5 text-slate-400 text-xs">{l.associate?.name || '—'}</td>
                        <td className="px-3 py-2.5">{l.assocStatus ? ASSOC_BADGE[l.assocStatus] : <span className="text-slate-600 text-xs">—</span>}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-500 whitespace-nowrap">{format(new Date(l.createdAt), 'dd MMM yy')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-16 text-slate-500">
                  <div className="text-4xl mb-3">📭</div>
                  <p>No leads found for this filter</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
