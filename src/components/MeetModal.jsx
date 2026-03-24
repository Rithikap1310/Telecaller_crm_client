import { useState } from 'react'
import api from '../lib/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { Calendar, Phone, MapPin, X, CheckCircle } from 'lucide-react'

export default function MeetModal({ lead, onClose, onSaved }) {
  const [outcome, setOutcome] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [time, setTime] = useState('10:00')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const [interested, setInterested] = useState('')
  const [bookingStatus, setBookingStatus] = useState('')
  const [followDate, setFollowDate] = useState('')
  const [followTime, setFollowTime] = useState('')

  async function save() {
    if (!outcome) {
      toast.error('Select outcome')
      return
    }

    setSaving(true)
    try {
      await api.post(`/leads/${lead.id}/meeting`, {
        outcome,
        meetingDate: `${date}T${time}`,
        notes,
        interested,
        bookingStatus,
        followUpDate: followDate,
        followUpTime: followTime
      })
      toast.success(`Meeting logged: ${outcome}`)
      onSaved()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-s1 border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-black text-xl flex items-center gap-2">
            <Calendar size={20} className="text-blue-400" />
            Log Meeting Outcome
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-s2 border border-border flex items-center justify-center text-slate-500 hover:text-white transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="bg-s2 border border-border rounded-xl p-4 mb-6">
          <div className="font-black text-lg text-slate-100">{lead.name}</div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-2">
            <span className="flex items-center gap-1.5"><Phone size={12} /> {lead.phone}</span>
            <span className="flex items-center gap-1.5"><MapPin size={12} /> {lead.location || 'Location not set'}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Date</label>
            <input type="date" className="input h-11" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div>
            <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Time</label>
            <input type="time" className="input h-11" value={time} onChange={e => setTime(e.target.value)} />
          </div>
        </div>

        <div className="mb-4">
          <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Outcome *</label>
          <select className="input h-11" value={outcome} onChange={e => {
            setOutcome(e.target.value);
            if (e.target.value !== 'SITEVISIT') setInterested('');
          }}>
            <option value="">Select Outcome</option>
            <option value="SITEVISIT">🏢 Site Visit Done</option>
            <option value="FOLLOWUP">⏳ Follow Up Required</option>
            <option value="BOOKED">💰 Booked</option>
            <option value="COLD">❄️ Gone Cold</option>
          </select>
        </div>

        {outcome === "SITEVISIT" && (
          <div className="mb-4 animate-in slide-in-from-top-2 duration-200">
            <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Interested to Book?</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setInterested('YES')}
                className={`py-2 rounded-xl text-sm font-bold border transition-all ${interested === 'YES' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-s2 border-border text-slate-400'}`}
              >
                Yes, Interested
              </button>
              <button
                onClick={() => { setInterested('NO'); setBookingStatus(''); }}
                className={`py-2 rounded-xl text-sm font-bold border transition-all ${interested === 'NO' ? 'bg-rose-500/10 border-rose-500 text-rose-400' : 'bg-s2 border-border text-slate-400'}`}
              >
                No / Maybe
              </button>
            </div>
          </div>
        )}

        {interested === "YES" && (
          <div className="mb-4 animate-in slide-in-from-top-2 duration-200">
            <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Final Status</label>
            <select className="input h-11" value={bookingStatus} onChange={e => setBookingStatus(e.target.value)}>
              <option value="">Select Status</option>
              <option value="BOOKED">💰 Confirmed Booking</option>
              <option value="PAYMENT_PENDING">💳 Payment Pending</option>
            </select>
          </div>
        )}

        {(interested === "NO" || outcome === "FOLLOWUP") && (
          <div className="grid grid-cols-2 gap-4 mb-4 animate-in slide-in-from-top-2 duration-200">
            <div>
              <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Next Followup Date</label>
              <input type="date" className="input h-11" value={followDate} onChange={e => setFollowDate(e.target.value)} />
            </div>
            <div>
              <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Time</label>
              <input type="time" className="input h-11" value={followTime} onChange={e => setFollowTime(e.target.value)} />
            </div>
          </div>
        )}

        <div className="mb-6">
          <label className="label text-[11px] mb-1.5 font-bold uppercase tracking-wider text-slate-500">Closing Remarks</label>
          <textarea className="input py-3" rows={3} placeholder="Add detailed notes about the meeting..." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div className="flex gap-3">
          <button onClick={save} disabled={saving} className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
            {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle size={18} /> Save Outcome</>}
          </button>
          <button onClick={onClose} className="px-6 h-12 rounded-xl bg-s2 border border-border text-slate-400 font-bold text-sm hover:text-white transition-all">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
