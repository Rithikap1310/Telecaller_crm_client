import { useEffect, useState } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import Loading from "../components/Loading";
import { Search, UserPlus, Edit2, Trash2, History, Shield, Mail, Phone, Fingerprint, Landmark, Calendar, SearchCheck, X, RefreshCw } from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";

const AVAIL_CFG = {
  AVAILABLE: { label: "Available", dot: "#10b981" },
  LUNCH: { label: "Lunch Break", dot: "#f59e0b" },
  MEETING: { label: "In Meeting", dot: "#6366f1" },
  BREAK: { label: "Short Break", dot: "#38bdf8" },
  AWAY: { label: "Away", dot: "#94a3b8" },
  OFFLINE: { label: "Offline", dot: "#475569" },
};

function UserModal({ role, user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: role || (user ? user.role : "TELECALLER"),
    dob: "",
    gender: "",
    aadhaarNum: "",
    panNum: "",
    bankName: "",
    branch: "",
    accountHolder: "",
    bankAccount: "",
    ifscCode: "",
    nomineeName: "",
    nomineePhone: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        password: "",
        phone: user.phone || "",
        role: user.role || "TELECALLER",
        dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : "",
        gender: user.gender || "",
        aadhaarNum: user.aadhaarNum || "",
        panNum: user.panNum || "",
        bankName: user.bankName || "",
        branch: user.branch || "",
        accountHolder: user.accountHolder || "",
        bankAccount: user.bankAccount || "",
        ifscCode: user.ifscCode || "",
        nomineeName: user.nomineeName || "",
        nomineePhone: user.nomineePhone || "",
      });
    }
  }, [user]);

  async function submit() {
    if (!form.name || !form.email) {
      toast.error("Name and email are required");
      return;
    }

    setLoading(true);
    try {
      let res;
      if (user) {
        res = await api.patch(`/users/${user.id}`, form);
        toast.success(`${form.name} updated`);
      } else {
        res = await api.post("/users", form);
        toast.success(`${form.name} added`);
      }
      onSaved(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error");
    } finally {
      setLoading(true);
      setTimeout(() => setLoading(false), 500);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-s1 border border-border rounded-3xl p-6 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <h3 className="text-lg font-black mb-6 flex items-center gap-2">
          {user ? <Edit2 size={20} className="text-blue-400" /> : <UserPlus size={20} className="text-blue-400" />}
          {user ? "Edit User Account" : "Add New User"}
        </h3>

        <div className="space-y-6 overflow-y-auto px-1 custom-scrollbar pb-6">
          {/* PERSONAL SECTION */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-500 border-b border-border/30 pb-1">Personal Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Full Name</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: John Doe" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Email ID</label>
                <input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Ex: john@leadflow.com" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Phone Number</label>
                <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Ex: 919876543210" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Role Type</label>
                <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="TELECALLER">Telecaller</option>
                  <option value="ASSOCIATE">Associate</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Gender</label>
                <select className="input" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Date of Birth</label>
                <input className="input" type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
              </div>
              {!user && (
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Initial Password</label>
                  <input className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Set login password" />
                </div>
              )}
            </div>
          </div>

          {/* IDENTITY SECTION */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-500 border-b border-border/30 pb-1">Identity & Documents</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Aadhaar Number</label>
                <input className="input" value={form.aadhaarNum} onChange={e => setForm({ ...form, aadhaarNum: e.target.value })} placeholder="12-digit UID" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">PAN Card Number</label>
                <input className="input" value={form.panNum} onChange={e => setForm({ ...form, panNum: e.target.value })} placeholder="Enter PAN" />
              </div>
            </div>
          </div>

          {/* BANKING SECTION */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-500 border-b border-border/30 pb-1">Banking Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Bank Name</label>
                <input className="input" value={form.bankName} onChange={e => setForm({ ...form, bankName: e.target.value })} placeholder="Ex: SBI / HDFC" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Account Number</label>
                <input className="input" value={form.bankAccount} onChange={e => setForm({ ...form, bankAccount: e.target.value })} placeholder="Account No." />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Branch Name</label>
                <input className="input" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} placeholder="Branch location" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">IFSC Code</label>
                <input className="input" value={form.ifscCode} onChange={e => setForm({ ...form, ifscCode: e.target.value })} placeholder="Bank IFSC" />
              </div>
            </div>
          </div>

          {/* NOMINEE SECTION */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-500 border-b border-border/30 pb-1">Nominee Info</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Nominee Name</label>
                <input className="input" value={form.nomineeName} onChange={e => setForm({ ...form, nomineeName: e.target.value })} placeholder="Full name" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block mb-1">Nominee Phone</label>
                <input className="input" value={form.nomineePhone} onChange={e => setForm({ ...form, nomineePhone: e.target.value })} placeholder="Phone NO." />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-2 pt-4 border-t border-border">
          <button onClick={submit} disabled={loading} className="btn-primary flex-1">
            {loading ? "Saving..." : (user ? "Update User Data" : "Create User")}
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
}

function BankInfoModal({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-s1 border border-border rounded-3xl p-6 w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-black flex items-center gap-2">
            <Landmark size={20} className="text-amber-400" /> Banking & Identity Details
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20} /></button>
        </div>

        <div className="overflow-y-auto space-y-6 flex-1 pr-2 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-s2/30 p-3 rounded-xl border border-border/50">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-tighter">Aadhaar Card</label>
              <div className="font-mono text-sm text-slate-200 mt-1">{user.aadhaarNum || "Not Provided"}</div>
            </div>
            <div className="bg-s2/30 p-3 rounded-xl border border-border/50">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-tighter">PAN Card</label>
              <div className="font-mono text-sm text-slate-200 mt-1">{user.panNum || "Not Provided"}</div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 border-b border-border/30 pb-1">Bank Account</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500">Bank Name</label>
                <div className="text-sm text-slate-200">{user.bankName || "—"}</div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Account Number</label>
                <div className="text-sm font-mono text-slate-200">{user.bankAccount || "—"}</div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Branch</label>
                <div className="text-sm text-slate-200">{user.branch || "—"}</div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">IFSC Code</label>
                <div className="text-sm font-mono text-slate-200">{user.ifscCode || "—"}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-slate-400 border-b border-border/30 pb-1">Nominee Details</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500">Nominee Name</label>
                <div className="text-sm text-slate-200">{user.nomineeName || "—"}</div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Nominee Phone</label>
                <div className="text-sm text-slate-200">{user.nomineePhone || "—"}</div>
              </div>
            </div>
          </div>
        </div>

        <button onClick={onClose} className="btn-secondary mt-6 w-full">Close View</button>
      </div>
    </div>
  );
}

function UserHistoryModal({ user, onClose }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    from: format(new Date(), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchHistory();
  }, [filters]);

  async function fetchHistory() {
    setLoading(true);
    try {
      const res = await api.get(`/users/${user.id}/leads`, { params: filters });
      setLeads(res.data);
    } catch (e) {
      toast.error("Failed to load user history");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-s1 border border-border rounded-3xl p-6 w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h3 className="text-lg font-black flex items-center gap-2">
            <History size={20} className="text-blue-400" /> Lead Assignment History: <span className="text-blue-400">{user.name}</span>
          </h3>

          <div className="flex items-center gap-2 bg-s2/50 p-2 rounded-xl border border-border">
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-white opacity-80" />
              <input
                type="date"
                className="bg-transparent cursor-pointer border-none text-sm text-white focus:ring-0 p-0"
                value={filters.from}
                onChange={e => setFilters({ ...filters, from: e.target.value })}
              />
            </div>
            <span className="text-slate-600">to</span>
            <input
              type="date"
              className="bg-transparent border-none text-sm text-white focus:ring-0 p-0"
              value={filters.to}
              onChange={e => setFilters({ ...filters, to: e.target.value })}
            />
          </div>
        </div>

        <div className="flex-1 overflow-x-auto custom-scrollbar">
          {loading ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm italic">
              <RefreshCw size={20} className="animate-spin mr-2" /> Loading assigned leads...
            </div>
          ) : leads.length > 0 ? (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-s2 border-b border-border uppercase tracking-widest text-[9px] font-black text-slate-500">
                  <th className="px-4 py-3">S.No</th>
                  <th className="px-4 py-3">Lead Name</th>
                  {user.role === 'ADMIN' ? (
                    <>
                      <th className="px-4 py-3">Assigned To (TC)</th>
                      <th className="px-4 py-3">Assigned To (Assoc)</th>
                    </>
                  ) : (
                    <th className="px-4 py-3">Phone</th>
                  )}
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {leads.map((l, idx) => (
                  <tr key={l.id} className="hover:bg-s2/20">
                    <td className="px-4 py-4 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-4 font-black">{l.name}</td>
                    {user.role === 'ADMIN' ? (
                      <>
                        <td className="px-4 py-4 text-slate-300">{l.telecaller?.name || "—"}</td>
                        <td className="px-4 py-4 text-slate-300">{l.associate?.name || "—"}</td>
                      </>
                    ) : (
                      <td className="px-4 py-4 text-slate-400">{l.phone}</td>
                    )}
                    <td className="px-4 py-4">
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-[9px]">
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-500">{format(new Date(l.createdAt), 'dd MMM yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 p-10">
              <SearchCheck size={32} className="mb-2 opacity-20" />
              <p>No leads found for this period</p>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-6 pt-4 border-t border-border">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            Total Recorded: <span className="text-white bg-blue-600 px-2 py-0.5 rounded ml-1">{leads.length}</span>
          </div>
          <button onClick={onClose} className="btn-secondary">Close History</button>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [bankingUser, setBankingUser] = useState(null);
  const [historyUser, setHistoryUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const r = await api.get("/users");
      setUsers(r.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function confirmDelete() {
    try {
      await api.delete(`/users/${deleteUser.id}`);
      setUsers(prev => prev.filter(u => u.id !== deleteUser.id));
      toast.success("User deleted successfully");
    } catch (e) {
      toast.error("Failed to delete user");
    } finally {
      setDeleteUser(null);
    }
  }

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.id.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  if (loading) return <Loading text="Fetching team database..." />;

  return (
    <div className="pb-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Manage All Users</h1>
          <p className="text-sm text-slate-400 mt-1">Control access, view credentials and track history</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <input
              className="input pr-10"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          </div>
          <button onClick={() => setModal(true)} className="btn-primary whitespace-nowrap">
            <UserPlus size={16} className="mr-2" /> Add User
          </button>
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-s2/20 border-b border-border">
                {["sl.no", "User Identity", "Contact Info", "Role Access", "Actions"].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filtered.map((u, i) => (
                <tr key={u.id} className="hover:bg-s2/30 transition-colors">
                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">{i + 1}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-black">
                        {u.name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">{u.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter">{u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Mail size={12} className="text-slate-600" /> {u.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Phone size={12} className="text-slate-600" /> {u.phone || "—"}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest
                      ${u.role === 'ADMIN' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                        u.role === 'TELECALLER' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                          'bg-purple-500/10 border-purple-500/20 text-purple-400'}`}>
                      <Shield size={10} /> {u.role}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setBankingUser(u)}
                        className="w-8 h-8 rounded-lg bg-s2 border border-border flex items-center justify-center text-amber-500 hover:bg-amber-500/10 transition-all"
                        title="Banking Info"
                      >
                        <Landmark size={14} />
                      </button>
                      <button
                        onClick={() => setHistoryUser(u)}
                        className="w-8 h-8 rounded-lg bg-s2 border border-border flex items-center justify-center text-blue-400 hover:bg-blue-500/10 transition-all"
                        title="Leads History"
                      >
                        <History size={14} />
                      </button>
                      <button
                        onClick={() => setEditingUser(u)}
                        className="w-8 h-8 rounded-lg bg-s2 border border-border flex items-center justify-center text-emerald-400 hover:bg-emerald-500/10 transition-all"
                        title="Edit User"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteUser(u)}
                        className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-all"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(modal || editingUser) && (
        <UserModal
          user={editingUser}
          onClose={() => { setModal(false); setEditingUser(null); }}
          onSaved={loadUsers}
        />
      )}

      {bankingUser && (
        <BankInfoModal user={bankingUser} onClose={() => setBankingUser(null)} />
      )}

      {historyUser && (
        <UserHistoryModal user={historyUser} onClose={() => setHistoryUser(null)} />
      )}


      <ConfirmModal
        open={!!deleteUser}
        onCancel={() => setDeleteUser(null)}
        onConfirm={confirmDelete}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete ${deleteUser?.name}? This cannot be undone.`}
      />
    </div>
  );
}
