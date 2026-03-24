import { useState, useEffect } from 'react'
import api from '../lib/api'
import Loading from '../components/Loading'
import toast from 'react-hot-toast'
import { Upload, FileText, Plus, Users, CheckCircle, Download, X, Phone, AlertCircle, Inbox, Globe, Megaphone, Users2, MapPin, MoreHorizontal } from 'lucide-react'

const SRC_OPTS = {
  WEBSITE: ['Company Website', '99Acres', 'MagicBricks', 'Housing.com', 'NoBroker'],
  SOCIAL_MEDIA: ['Facebook', 'Instagram', 'LinkedIn', 'YouTube'],
  REFERRAL: ['Client Referral', 'Employee Referral'],
  WALK_IN: ['Office Walk-in', 'Site Walk-in'],
  OTHER: ['Cold Call', 'Event', 'Newspaper']
}
const AVAIL_COLORS = {
  AVAILABLE: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  LUNCH: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
  BREAK: "bg-sky-500/10 border-sky-500/20 text-sky-400",
  MEETING: "bg-purple-500/10 border-purple-500/20 text-purple-400",
  AWAY: "bg-slate-500/10 border-slate-500/20 text-slate-400",
  OFFLINE: "bg-slate-800/50 border-border text-slate-500"
}

export default function UploadPage() {
  const [users, setUsers] = useState([])
  const [drag, setDrag] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [prog, setProg] = useState(0)
  const [result, setResult] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', location: '', source: 'WEBSITE', sourceDetail: 'Company Website' })

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/users').then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading text="Preparing workspace..." />;

  const tcs = users.filter(u => u.role === 'TELECALLER')

  async function uploadFile(file) {
    if (!file) return
    if (!file.name.endsWith('.csv')) {
      toast.error('Only CSV files are supported')
      return
    }

    setUploading(true)
    setProg(10)
    const fd = new FormData()
    fd.append('file', file)

    try {
      setProg(40)
      const res = await api.post('/leads/bulk', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setProg(100)
      setResult({ count: res.data.count, name: file.name })
      toast.success(`${res.data.count} leads imported successfully`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Import failed')
      setProg(0)
    } finally {
      setUploading(false)
      setTimeout(() => setProg(0), 1500)
    }
  }

  async function addManual() {
    if (!form.name || !form.phone) {
      toast.error('Name and phone are required')
      return
    }
    try {
      await api.post('/leads', form)
      toast.success(`Lead added: ${form.name}`)
      setForm({ name: '', phone: '', email: '', location: '', source: 'WEBSITE', sourceDetail: 'Company Website' })
    } catch {
      toast.error('Failed to add lead')
    }
  }

  function dlSample() {
    const csv = `name,phone,email,source,source_detail,location\nAmit Sharma,9876543210,amit@gmail.com,website,99Acres,Hyderabad\nSunita Reddy,9876543211,sunita@gmail.com,social_media,Facebook,Secunderabad`
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'leadflow_sample.csv'
    a.click()
  }

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
          <Upload size={24} className="text-blue-400" />
          Import Engine
        </h1>
        <p className="text-sm text-slate-400 mt-1 uppercase tracking-widest font-bold">
          High-speed CSV processing and manual data entry
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        {/* CSV UPLOAD */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <FileText size={18} className="text-blue-400" />
              Batch Processor
            </h2>
            <button onClick={dlSample} className="text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1.5">
              <Download size={14} /> Sample.csv
            </button>
          </div>

          <div
            className={`h-24 flex items-center justify-between gap-4 border-2 border-dashed rounded-xl px-4 transition-all duration-300 relative group overflow-hidden
  ${drag ? "border-blue-500 bg-blue-500/10" : "border-border/40 bg-s2/20 hover:border-border"}`}
            onClick={() => document.getElementById("csv-input").click()}
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); uploadFile(e.dataTransfer.files[0]) }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-s2 border border-border flex items-center justify-center text-lg">
                ☁️
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-200">
                  Import CSV
                </p>

                <p className="text-[9px] text-slate-500">
                  name, phone, email, source
                </p>
              </div>
            </div>

            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-s1/80 backdrop-blur-sm">
                <div className="flex items-center gap-3 px-4 w-full max-w-sm">
                  <div className="w-4 h-4 border-2 border-blue-500/20 border-t-blue-400 rounded-full animate-spin shrink-0" />
                  <div className="flex-1 h-1 bg-s2 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: prog + '%' }} />
                  </div>
                  <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest">{prog}%</span>
                </div>
              </div>
            )}

            <button className="ml-auto text-[10px] text-blue-400 font-bold hover:text-white transition-all uppercase tracking-widest px-3 py-1.5 rounded-lg hover:bg-blue-500/10">Browse</button>
          </div>

          <input id="csv-input" type="file" accept=".csv" className="hidden" onChange={e => uploadFile(e.target.files[0])} />

          {result && !uploading && (
            <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4 animate-in slide-in-from-top-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-black text-emerald-400 uppercase tracking-wider">Success: {result.count} Leads Imported</div>
                <div className="text-[10px] text-slate-500 truncate mt-0.5">{result.name}</div>
              </div>
              <button onClick={() => setResult(null)} className="text-slate-500 hover:text-slate-300 transition-colors">
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* FORMAT GUIDE */}
        {/* <div className="card">
          <div className="mb-6">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-400" />
              Column Definitions
            </h2>
          </div>
          <div className="space-y-4">
            {[
              { col: 'name', desc: 'Full profile name (Min 2 chars)', icon: <Users size={12} /> },
              { col: 'phone', desc: 'Digits only (Unique constraint handles duplicates)', icon: <Phone size={12} /> },
              { col: 'email', desc: 'Standard RFC format (Optional)', icon: <Inbox size={12} /> },
              { col: 'source', desc: 'WEBSITE, SOCIAL_MEDIA, REFERRAL, etc.', icon: <Globe size={12} /> },
              { col: 'source_detail', desc: 'Specific origin (e.g. 99Acres)', icon: <MoreHorizontal size={12} /> },
              { col: 'location', desc: 'City, Metro or Locality', icon: <MapPin size={12} /> },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-2xl bg-s2/40 border border-border/30 hover:border-border/60 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-s1 border border-border flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <div className="flex-1">
                  <code className="text-[11px] font-black text-blue-300 uppercase tracking-widest">{f.col}</code>
                  <p className="text-[10px] text-slate-500 mt-1 font-bold">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div> */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MANUAL ADD */}
        <div className="card">
          <div className="mb-6">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <Plus size={18} className="text-blue-400" />
              Lead Entry Terminal
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Name *</label>
              <input className="input h-11" placeholder="Lead Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Phone *</label>
              <input className="input h-11" placeholder="98XXXXXXXX" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</label>
              <input className="input h-11" type="email" placeholder="example@mail.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Service Location</label>
              <input className="input h-11" placeholder="City Area" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Traffic Source</label>
              <select className="input h-11" value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value, sourceDetail: (SRC_OPTS[e.target.value] || [''])[0] }))}>
                {Object.keys(SRC_OPTS).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Detail Or Origin</label>
              <select className="input h-11" value={form.sourceDetail} onChange={e => setForm(p => ({ ...p, sourceDetail: e.target.value }))}>
                {(SRC_OPTS[form.source] || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button onClick={addManual} className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
            <Plus size={18} /> Add New Lead
          </button>
        </div>

        {/* DISPATCH QUEUE */}
        <div className="card">

          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 mb-6">
            <Users2 size={18} className="text-emerald-400" />
            Dispatch Workforce
          </h2>

          <div className="space-y-3 max-h-[360px] overflow-y-auto">

            {tcs.map(tc => {

              const tcAvail = tc.isOnline ? tc.availability || "AVAILABLE" : "OFFLINE"
              const style = AVAIL_COLORS[tcAvail] || AVAIL_COLORS.OFFLINE

              return (

                <div
                  key={tc.id}
                  className="flex items-center gap-4 p-4 rounded-2xl border bg-s2 border-border/50"
                >

                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-black text-blue-400">
                    {tc.name[0]}
                  </div>

                  <div className="flex-1">

                    <div className="text-xs font-black text-slate-200">
                      {tc.name}
                    </div>

                    <div className="text-[10px] text-slate-500">
                      {tc.email}
                    </div>

                  </div>

                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${style}`}>
                    ● {tcAvail === "AVAILABLE" ? "ACTIVE" : tcAvail}
                  </div>

                </div>

              )

            })}

          </div>

        </div>
        {/* <div className="card">
          <div className="mb-6">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <Users2 size={18} className="text-emerald-400" />
              Dispatch Workforce
            </h2>
          </div>
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-2 custom-scrollbar">
            {tcs.map(tc => {
              const tcAvail = tc.isOnline ? tc.availability || 'AVAILABLE' : 'OFFLINE'
              const canReceive = tc.isOnline && tc.availability === 'AVAILABLE'
              return (
                <div key={tc.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${canReceive ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-s2 border-border/50 opacity-60'}`}>
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-black text-blue-400 capitalize">
                    {tc.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-slate-200 truncate">{tc.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-bold truncate">{tc.email}</div>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-colors ${canReceive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-800/50 border-border text-slate-500'
                    }`}>
                    {canReceive ? '● ACTIVE' : '○ ' + tcAvail}
                  </div>
                </div>
              )
            })}
            {!tcs.length && (
              <div className="py-10 text-center opacity-30 text-xs font-black uppercase tracking-widest">
                No active telecallers in pool
              </div>
            )}
          </div>
          <div className="mt-6 pt-6 border-t border-border/40">
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
              <AlertCircle size={18} className="text-blue-400 shrink-0" />
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide leading-relaxed">
                Leads imported via batch processing are automatically distributed to the active workforce listed above based on system load balancing.
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  )
}
