import { useState } from 'react'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { Phone, MapPin, X, CheckCircle } from 'lucide-react'

export default function CallModal({ lead, onClose, onSaved }) {
  const [status, setStatus] = useState(lead.status !== 'NEW' ? lead.status : '')
  const [notes, setNotes] = useState('')
  const [cbAt, setCbAt] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!status) {
      toast.error('Select a status')
      return
    }
    setSaving(true)
    try {
      await api.patch(`/leads/${lead.id}/call`, {
        status,
        notes,
        callbackAt: cbAt ? new Date(cbAt) : null
      })
      toast.success(`${lead.name} updated to ${status}`)
      onSaved()
    } catch {
      toast.error('Failed to update lead')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-s1 border border-border rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-black text-xl flex items-center gap-2">
            <Phone size={20} className="text-blue-400" />
            Log Call Activity
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-s2 border border-border flex items-center justify-center text-slate-500 hover:text-white transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="bg-s2/50 border border-border rounded-2xl p-4 mb-6">
          <div className="font-black text-lg text-slate-100">{lead.name}</div>
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 mt-2 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><Phone size={12} /> {lead.phone}</span>
            <span className="flex items-center gap-1.5"><MapPin size={12} /> {lead.location || 'Location—'}</span>
          </div>
        </div>

        <div className="mb-4">
          <label className="label text-[11px] mb-2 font-black uppercase tracking-widest text-slate-500">Call Outcome *</label>
          <select className="input h-12" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Select an outcome</option>
            <option value="HOT">🔥 Hot — Extremely Interested</option>
            <option value="WARM">🌡️ Warm — Interested, Needs Discussion</option>
            <option value="COLD">❄️ Cold — Not Interested</option>
            <option value="LATER">🟣 Call Back Later</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="label text-[11px] mb-2 font-black uppercase tracking-widest text-slate-500">Discussion Notes</label>
          <textarea className="input py-3" rows={3} placeholder="Summarize your conversation..." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        {status === 'LATER' && (
          <div className="mb-6 animate-in slide-in-from-top-2 duration-200">
            <label className="label text-[11px] mb-2 font-black uppercase tracking-widest text-slate-500">Scheduled Callback Time</label>
            <input type="datetime-local" className="input h-12" value={cbAt} onChange={e => setCbAt(e.target.value)} />
          </div>
        )}

        <div className="flex gap-3 mt-2">
          <button onClick={save} disabled={saving} className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
            {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle size={18} /> Update Lead</>}
          </button>
          <button onClick={onClose} className="px-6 h-12 rounded-2xl bg-s2 border border-border text-slate-400 font-bold text-sm hover:text-white transition-all">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
