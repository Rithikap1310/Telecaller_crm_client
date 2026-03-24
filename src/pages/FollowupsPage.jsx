
import { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { format } from "date-fns";
import Loading from "../components/Loading";
import { Clock, Phone, MessageSquare, Calendar, ChevronRight } from "lucide-react";
import CallModal from "../components/CallModal";
import MeetModal from "../components/MeetModal";

export default function FollowupsPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [callLead, setCallLead] = useState(null);
  const [meetLead, setMeetLead] = useState(null);

  const isAdmin = user?.role === "ADMIN";
  const isTC = user?.role === "TELECALLER";
  const isAssoc = user?.role === "ASSOCIATE";

  useEffect(() => {
    fetchFollowups();
  }, []);

  async function fetchFollowups() {
    setLoading(true);
    try {
      // For TCs, we look for LATER status
      // For Associates, we look for leads they had a FOLLOWUP meeting with
      // For Admin, we show all scheduled follow-ups (LATER + FOLLOWUP)
      const status = isAdmin ? "FOLLOWUPS" : isAssoc ? "FOLLOWUP" : "LATER";
      const res = await api.get("/leads", { params: { status } });

      // Sort by follow-up date (most recent/imminent first)
      const sorted = res.data.sort((a, b) => {
        const dateA = new Date(a.callLogs?.[0]?.callbackAt || a.meetings?.[0]?.followUpDate || 0);
        const dateB = new Date(b.callLogs?.[0]?.callbackAt || b.meetings?.[0]?.followUpDate || 0);
        return dateA - dateB;
      });

      setLeads(sorted);
    } catch (err) {
      toast.error("Failed to fetch follow-ups");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading text="Loading your follow-up queue..." />;

  return (
    <div className="pb-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
          <Clock className="text-purple-400" />
          {isTC ? "Call Later Queue" : isAssoc ? "Meeting Follow-ups" : "All Follow-ups"}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Leads scheduled for a {isTC ? "callback" : "follow-up meeting"}.
        </p>
      </div>

      {isAdmin ? (
        <div className="card border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-s2/50 border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Lead Info</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Scheduled For</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Latest Remarks</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leads.map((l) => {
                  const followUpDate = l.callLogs?.[0]?.callbackAt || l.meetings?.[0]?.followUpDate;
                  const notes = l.callLogs?.[0]?.notes || l.meetings?.[0]?.notes;
                  return (
                    <tr key={l.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-100">{l.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{l.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-[11px] text-slate-300 font-bold">
                          <Calendar size={14} className="text-purple-400" />
                          {followUpDate ? format(new Date(followUpDate), "dd MMM yyyy · hh:mm a") : "Time not set"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[11px] text-slate-400 italic line-clamp-1 max-w-xs">{notes || "No remarks"}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`https://wa.me/${l.phone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all"
                            title="WhatsApp"
                          >
                            <MessageSquare size={16} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {leads.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-slate-500">
              <div className="w-16 h-16 rounded-2xl bg-s2 flex items-center justify-center text-3xl mb-4">✨</div>
              <h3 className="font-bold text-slate-400">All caught up!</h3>
              <p className="text-[10px] uppercase tracking-widest font-black mt-1">No pending follow-ups</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leads.map((l) => {
            const followUpDate = l.callLogs?.[0]?.callbackAt || l.meetings?.[0]?.followUpDate;
            const notes = l.callLogs?.[0]?.notes || l.meetings?.[0]?.notes;

            return (
              <div key={l.id} className="card group hover:border-purple-500/30 transition-all bg-s1/40 backdrop-blur-sm border-white/5 p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-100">{l.name}</h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{l.phone}</p>
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-[10px] font-black text-purple-400 uppercase tracking-widest">
                    Scheduled
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <Calendar size={14} className="text-slate-500" />
                    <span className="font-bold text-slate-300">
                      {followUpDate ? format(new Date(followUpDate), "dd MMM yyyy · hh:mm a") : "Time not set"}
                    </span>
                  </div>
                  {notes && (
                    <div className="bg-s2/50 rounded-xl p-3 border border-border/50">
                      <p className="text-[11px] text-slate-400 italic line-clamp-2">"{notes}"</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                  <a
                    href={`https://wa.me/${l.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-black flex items-center justify-center gap-2 uppercase tracking-wider hover:bg-emerald-500 hover:text-white transition-all"
                  >
                    <MessageSquare size={14} /> WhatsApp
                  </a>

                  <button
                    onClick={() => isAssoc ? setMeetLead(l) : setCallLead(l)}
                    className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center gap-2 uppercase tracking-wider hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20"
                  >
                    {isAssoc ? <Calendar size={14} /> : <Phone size={14} />}
                    {isAssoc ? "Log Meet" : "Log Call"}
                  </button>
                </div>
              </div>
            );
          })}

          {leads.length === 0 && (
            <div className="col-span-full py-20 bg-s1/20 border border-dashed border-border rounded-3xl flex flex-col items-center justify-center text-slate-500">
              <div className="w-16 h-16 rounded-2xl bg-s2 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                ✨
              </div>
              <h3 className="font-bold text-slate-400">All caught up!</h3>
              <p className="text-xs uppercase tracking-widest font-black mt-1">No pending follow-ups found</p>
            </div>
          )}
        </div>
      )}

      {callLead && (
        <CallModal
          lead={callLead}
          onClose={() => setCallLead(null)}
          onSaved={() => {
            setCallLead(null);
            fetchFollowups();
          }}
        />
      )}

      {meetLead && (
        <MeetModal
          lead={meetLead}
          onClose={() => setMeetLead(null)}
          onSaved={() => {
            setMeetLead(null);
            fetchFollowups();
          }}
        />
      )}
    </div>
  );
}
