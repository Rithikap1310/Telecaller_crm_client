import { X, Phone, Calendar, ClipboardList } from "lucide-react";
import { format } from "date-fns";

export default function LeadHistoryModal({ data, onClose }) {
  const calls = data?.calls || [];
  const meetings = data?.meetings || [];
  const lead = data?.lead || {};

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[110] p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-s1 border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h2 className="font-black text-xl flex items-center gap-2">
            <ClipboardList className="text-blue-400" size={20} />
            Lead Timeline & History
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const escapeCSV = (str) => `"${(str || '').replace(/"/g, '""')}"`;
                const csv = [
                  "Type,Date & Time,Lead Name,Phone,User,Outcome,Notes",
                  ...calls.map(c => `Call,${format(new Date(c.createdAt), "dd-MM-yyyy HH:mm:ss")},${escapeCSV(lead.name)},${escapeCSV(lead.phone)},${escapeCSV(c.telecaller?.name || 'Unassigned')},${c.status},${escapeCSV(c.notes)}`),
                  ...meetings.map(m => `Meeting,${m.meetingDate ? format(new Date(m.meetingDate), "dd-MM-yyyy HH:mm:ss") : '—'},${escapeCSV(lead.name)},${escapeCSV(lead.phone)},${escapeCSV(m.associate?.name || 'Unassigned')},${m.outcome},${escapeCSV(m.notes)}`)
                ].join('\n');
                const a = document.createElement('a');
                a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
                a.download = `Lead_History_${lead.name || 'Export'}.csv`;
                a.click();
              }}
              className="px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 text-[11px] font-black uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-colors"
            >
              ⬇️ Download CSV
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-s2 border border-border flex items-center justify-center text-slate-500 hover:text-white transition-all">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {/* CALL HISTORY */}
          <section className="mb-10">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <Phone size={14} className="text-rose-400" />
              Call Interactions
            </h3>
            <div className="bg-s2/50 border border-border rounded-xl overflow-x-auto shadow-inner custom-scrollbar">
              <table className="w-full text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-s2/80 border-b border-border">
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Telecaller</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Outcome</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Discussion Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {calls.length ? calls.map((c) => (
                    <tr key={c.id} className="hover:bg-s2/80 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap text-slate-300 font-mono">
                        {format(new Date(c.createdAt), "dd MMM yyyy, hh:mm a")}
                      </td>
                      <td className="px-4 py-4 text-slate-300 font-bold whitespace-nowrap">{c.telecaller?.name || 'Unassigned'}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-lg font-black text-[10px] border shadow-sm ${
                          c.status === 'HOT' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                          c.status === 'WARM' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-slate-500/10 text-slate-400 border-slate-500/20'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-400 italic leading-relaxed min-w-[300px]">{c.notes || '—'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center text-slate-500 italic">No call interactions found for this lead.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* MEETING HISTORY */}
          <section>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <Calendar size={14} className="text-blue-400" />
              Meeting Outcomes
            </h3>
            <div className="bg-s2/50 border border-border rounded-xl overflow-x-auto shadow-inner custom-scrollbar">
              <table className="w-full text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-s2/80 border-b border-border">
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Visit Date</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Associate</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Outcome</th>
                    <th className="px-4 py-3 text-left font-black text-slate-400 uppercase tracking-widest">Details & Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {meetings.length ? meetings.map((m) => (
                    <tr key={m.id} className="hover:bg-s2/80 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap text-slate-300 font-mono">
                        {m.meetingDate ? format(new Date(m.meetingDate), "dd MMM yyyy, hh:mm a") : '—'}
                      </td>
                      <td className="px-4 py-4 text-slate-300 font-bold whitespace-nowrap">{m.associate?.name || 'Unassigned'}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 font-black text-[10px] shadow-sm uppercase tracking-wider">
                          {m.outcome}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-400 leading-relaxed min-w-[300px]">
                        {m.notes && <div className="mb-2 text-slate-300">{m.notes}</div>}
                        <div className="flex flex-wrap gap-2 text-[9px] font-black uppercase tracking-tighter">
                          {m.interested && <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Interested: {m.interested}</span>}
                          {m.bookingStatus && <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">Booking: {m.bookingStatus}</span>}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center text-slate-500 italic">No meetings have been logged yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-border bg-s2/30 flex justify-end">
          <button onClick={onClose} className="px-8 py-2.5 rounded-xl bg-s2 border border-border text-slate-300 font-black hover:text-white transition-all text-sm shadow-lg">
            Close History
          </button>
        </div>
      </div>
    </div>
  );
}