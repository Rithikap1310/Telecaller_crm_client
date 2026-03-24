import { useEffect, useState, useMemo } from "react";
import api from "../lib/api";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { format } from "date-fns";
import Loading from "../components/Loading";
import { History, Edit2, Trash2, Plus, Search, Phone, MessageSquare, Calendar, CheckCircle } from "lucide-react";
import LeadHistoryModal from "../components/LeadHistoryModal";
import LeadModal from "../components/LeadModal";
import ConfirmModal from "../components/ConfirmModal";
import CallModal from "../components/CallModal";
import MeetModal from "../components/MeetModal";

function formatRelativeTime(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHrs < 24) {
    if (diffHrs === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    }
    return `${diffHrs} hour${diffHrs !== 1 ? 's' : ''} ago`;
  }

  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
}

function isToday(dateString) {
  if (!dateString) return false;
  const d = new Date(dateString);
  const today = new Date();
  return d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
}

const STATUS_BADGE = {
  NEW: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">New</span>,
  HOT: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-rose-500/10 text-rose-500 border border-rose-500/20">Hot</span>,
  WARM: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">Warm</span>,
  COLD: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-slate-500/10 text-slate-500 border border-slate-500/20">Cold</span>,
  LATER: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-purple-500/10 text-purple-500 border border-purple-500/20">Later</span>,
  BOOKED: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-blue-500/10 text-blue-500 border border-blue-500/20">Booked</span>,
  PAYMENT_PENDING: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-orange-500/10 text-orange-500 border border-orange-500/20">Pay Pending</span>,
};

const ASSOC_BADGE = {
  SITEVISIT: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">SV</span>,
  INTERESTED: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-teal-500/10 text-teal-500 border border-teal-500/20">Interested</span>,
  COLD: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-slate-500/10 text-slate-500 border border-slate-500/20">Cold</span>,
  BOOKED: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-blue-500/10 text-blue-500 border border-blue-500/20">Booked</span>,
  PAYMENT_PENDING: <span className="px-2 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-orange-500/10 text-orange-500 border border-orange-500/20">Pay Pending</span>,
};

export default function LeadsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get("status") || "ALL";

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [historyData, setHistoryData] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deletingLead, setDeletingLead] = useState(null);
  const [callLead, setCallLead] = useState(null);
  const [meetLead, setMeetLead] = useState(null);

  const navigate = useNavigate();

  const isAdmin = user?.role === "ADMIN";
  const isTC = user?.role === "TELECALLER";
  const isAssoc = user?.role === "ASSOCIATE";

  useEffect(() => {
    fetchLeads();
    if (isAdmin) fetchUsers();
  }, [isAdmin]);

  async function fetchLeads() {
    setLoading(true);
    try {
      const res = await api.get("/leads");
      setLeads(res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      toast.error("Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading text="Loading your leads..." />;

  async function fetchUsers() {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) { }
  }

  const tcs = users.filter((u) => u.role === "TELECALLER" && u.isOnline);
  const associates = users.filter((u) => u.role === "ASSOCIATE" && u.isOnline);

  const adminStatuses = ["ALL", "NEW", "HOT", "WARM", "COLD", "LATER", "SITEVISIT", "INTERESTED", "FOLLOWUP", "BOOKED", "PAYMENT_PENDING"];
  const tcStatuses = ["ALL", "NEW", "HOT", "WARM", "COLD", "LATER"];
  const assocStatuses = ["ALL", "NEW", "HOT", "SITEVISIT", "INTERESTED", "FOLLOWUP", "BOOKED", "PAYMENT_PENDING", "COLD"];
  const availableStatuses = isAdmin ? adminStatuses : isTC ? tcStatuses : assocStatuses;

  const filtered = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search);

    let matchesStatus = false;
    if (statusFilter === "ALL") {
      matchesStatus = true;
    } else if (statusFilter === "NEW") {
      if (isAssoc) {
        matchesStatus = l.status === "HOT" && !l.assocStatus;
      } else {
        matchesStatus = l.status === "NEW";
      }
    } else {
      matchesStatus = l.status === statusFilter || l.assocStatus === statusFilter;
    }

    return matchesSearch && matchesStatus;
  });

  async function assignLead(leadId, tcId, assocId) {
    if (!isAdmin) return;
    try {
      const data = {};
      if (tcId !== undefined) data.telecallerId = tcId || null;
      if (assocId !== undefined) data.associateId = assocId || null;

      const res = await api.patch(`/leads/${leadId}/assign`, data);
      const updatedLead = res.data;
      setLeads((prev) => prev.map((l) => (l.id === leadId ? updatedLead : l)));
      toast.success("Assignment updated");
    } catch {
      toast.error("Assignment failed");
    }
  }

  async function openHistory(lead) {
    try {
      const res = await api.get(`/leads/${lead.id}/history`);
      const data = res.data || {};
      setHistoryData({
        lead: lead,
        calls: data.calls || [],
        meetings: data.meetings || [],
      });
      setShowHistory(true);
    } catch (err) {
      toast.error("Unable to load history");
    }
  }

  async function deleteLead() {
    if (!deletingLead) return;
    try {
      await api.delete(`/leads/${deletingLead.id}`);
      setLeads((prev) => prev.filter((l) => l.id !== deletingLead.id));
      toast.success("Lead deleted");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingLead(null);
    }
  }

  return (
    <div>
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight">All Leads</h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAdmin ? "View, assign & track every lead" : "Track and manage your assigned leads"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* SEARCH */}
          <div className="relative flex-1 sm:w-64">
            <input
              className="input pr-10"
              placeholder="Search name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
              <Search size={16} />
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => navigate("/upload")}
              className="btn-primary"
            >
              <Plus size={16} className="mr-2" /> Add Lead
            </button>
          )}
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 custom-scrollbar">
        {availableStatuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-2 text-[11px] font-bold rounded-xl transition whitespace-nowrap
            ${statusFilter === s
                ? "bg-blue-600/10 text-blue-600 shadow-lg shadow-blue-500/10 border border-blue-600/20"
                : "bg-s2 text-slate-400 hover:text-white border border-border"
              }`}
          >
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {[
                  "sl.no",
                  "Lead",
                  "Phone",
                  !isAdmin && "Contact",
                  "Source",
                  "Location",
                  isAdmin && "Telecaller",
                  "Status",
                  "Associate",
                  "Assoc Status",
                  "Sessions",
                  "Actions",
                  "Updated",
                ].filter(Boolean).map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((l, i) => (
                <tr
                  key={l.id}
                  className="border-b border-border/40 hover:bg-s2/50"
                >
                  <td className="px-3 py-2.5 text-slate-500 text-xs">
                    {i + 1}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold">{l.name}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {l.email}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {l.phone}
                  </td>
                  {!isAdmin && (
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {/* <a
                          href={`tel:${l.phone}`}
                          className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                          title="Call"
                        >
                          <Phone size={14} />
                        </a> */}
                        <a
                          href={`https://wa.me/${l.phone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all"
                          title="WhatsApp"
                        >
                          <MessageSquare size={14} />
                        </a>
                        {(isAdmin || isTC) && (
                          <button
                            onClick={() => setCallLead(l)}
                            className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                            title="Log Call"
                          >
                            <Phone size={14} className="rotate-90" />
                          </button>
                        )}
                        {(isAdmin || isAssoc) && (
                          <button
                            onClick={() => setMeetLead(l)}
                            className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 hover:bg-amber-500 hover:text-white transition-all"
                            title="Log Meeting"
                          >
                            <Calendar size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                  <td className="px-3 py-2.5 text-slate-400 text-xs text-nowrap">
                    {l.source} {l.sourceDetail ? "/ " + l.sourceDetail : ""}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {l.location || "-"}
                  </td>

                  {/* TELECALLER (Only for Admin) */}
                  {isAdmin && (
                    <td className="px-3 py-2.5 text-xs">
                      {l.telecaller ? (
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col">
                            <span className="text-slate-300 font-bold">
                              {l.telecaller.name}
                            </span>
                            <span className="text-[10px] text-slate-500">{l.telecaller.phone}</span>
                          </div>
                          <select
                            value={l.telecallerId || ""}
                            onChange={(e) => assignLead(l.id, e.target.value)}
                            className="bg-s2 border border-border text-white rounded px-2 py-1 text-[11px]"
                          >
                            <option value="">No TC</option>
                            {tcs.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <select
                          value=""
                          onChange={(e) => assignLead(l.id, e.target.value)}
                          className="bg-s2 border border-border text-white rounded-lg px-2 py-1 text-xs"
                        >
                          <option value="">Assign</option>
                          {tcs.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  )}

                  <td className="px-3 py-2.5">
                    {STATUS_BADGE[l.status] || <span className="text-slate-600 text-xs">-</span>}
                  </td>

                  <td className="px-3 py-2.5 text-slate-400 text-xs text-nowrap">
                    {isAdmin ? (
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col">
                          <span className="text-slate-300 font-bold">{l.associate?.name || "-"}</span>
                          <span className="text-[10px] text-slate-500">{l.associate?.phone}</span>
                        </div>
                        <select
                          value={l.associateId || ""}
                          onChange={(e) => assignLead(l.id, undefined, e.target.value)}
                          className="bg-s2 border border-border text-white rounded px-2 py-1 text-[11px]"
                        >
                          <option value="">No Associate</option>
                          {associates.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : l.status === "HOT" ? (
                      <div className="flex flex-col">
                        <span className="text-slate-300 font-bold">{l.associate?.name || "-"}</span>
                        <span className="text-[10px] text-slate-500">{l.associate?.phone}</span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>

                  <td className="px-3 py-2.5">
                    {l.assocStatus ? ASSOC_BADGE[l.assocStatus] : <span className="text-slate-600 text-xs">-</span>}
                  </td>

                  <td className="px-3 py-2.5 text-xs font-bold text-blue-400">
                    {(l.callLogs?.length || 0) + (l.meetings?.length || 0)}
                  </td>

                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openHistory(l)}
                        className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-blue-500/10"
                        title="View History"
                      >
                        <History size={16} />
                      </button>

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => setEditingLead(l)}
                            className="text-emerald-400 hover:text-emerald-300 p-1 rounded-md hover:bg-emerald-500/10"
                            title="Edit Lead"
                          >
                            <Edit2 size={16} />
                          </button>

                          <button
                            onClick={() => setDeletingLead(l)}
                            className="text-rose-400 hover:text-rose-300 p-1 rounded-md hover:bg-rose-500/10"
                            title="Delete Lead"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-[10px] text-slate-500 whitespace-nowrap font-mono">
                    {l.updatedAt ? format(new Date(l.updatedAt), "dd/MM/yy HH:mm") : "-"}
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td
                    colSpan={isAdmin ? 12 : 11}
                    className="py-12 text-center text-slate-500 font-bold italic"
                  >
                    No leads found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showHistory && (
        <LeadHistoryModal
          data={historyData}
          onClose={() => setShowHistory(false)}
        />
      )}

      {editingLead && (
        <LeadModal
          lead={editingLead}
          onClose={() => setEditingLead(null)}
          onSaved={(updated) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
          }}
        />
      )}

      <ConfirmModal
        open={!!deletingLead}
        onCancel={() => setDeletingLead(null)}
        onConfirm={deleteLead}
      />

      {callLead && (
        <CallModal
          lead={callLead}
          onClose={() => setCallLead(null)}
          onSaved={() => {
            setCallLead(null);
            fetchLeads();
          }}
        />
      )}

      {meetLead && (
        <MeetModal
          lead={meetLead}
          onClose={() => setMeetLead(null)}
          onSaved={() => {
            setMeetLead(null);
            fetchLeads();
          }}
        />
      )}
    </div>
  );
}
