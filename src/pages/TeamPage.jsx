import { useEffect, useState } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import Loading from "../components/Loading";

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
    firstName: "",
    lastName: "",
    dob: "",
    gender: "",
    email: "",
    password: "",
    phone: "",
    aadhaarNum: "",
    panNum: "",
    bankName: "",
    branch: "",
    accountHolder: "",
    bankAccount: "",
    ifscCode: "",
    nomineeName: "",
    nomineePhone: "",
    userAuthId: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : "",
        gender: user.gender || "",
        email: user.email || "",
        password: "",
        phone: user.phone || "",
        aadhaarNum: user.aadhaarNum || "",
        panNum: user.panNum || "",
        bankName: user.bankName || "",
        branch: user.branch || "",
        accountHolder: user.accountHolder || "",
        bankAccount: user.bankAccount || "",
        ifscCode: user.ifscCode || "",
        nomineeName: user.nomineeName || "",
        nomineePhone: user.nomineePhone || "",
        userAuthId: user.userAuthId || "",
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
        res = await api.patch(`/users/${user.id}`, { ...form, role });
        toast.success(`${form.name} updated`);
      } else {
        res = await api.post("/users", { ...form, role });
        toast.success(`${form.name} added`);
      }

      onSaved(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-s1 border border-bord2 rounded-3xl p-8 w-full max-w-2xl mx-4 shadow-2xl relative">

        <div className="flex justify-between items-center mb-6">
          <h3 className="font-extrabold text-lg">
            {user ? "Edit" : "Add"} {role === "TELECALLER" ? "Telecaller" : "Associate"}
          </h3>

          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {[
            ["Full Name *", "name", "text"],
            ["First Name", "firstName", "text"],
            ["Last Name", "lastName", "text"],
            ["Email *", "email", "email"],
            ["Phone", "phone", "tel"],
            ["DOB", "dob", "date"],
            ["Gender", "gender", "text"],
            ["Aadhaar Num", "aadhaarNum", "text"],
            ["PAN Number", "panNum", "text"],
            ["Bank Name", "bankName", "text"],
            ["Bank Account", "bankAccount", "text"],
            ["IFSC Code", "ifscCode", "text"],
            ["Nominee Name", "nomineeName", "text"],
            ["Nominee Phone", "nomineePhone", "tel"],
          ].map(([lbl, key, type]) => (
            <div key={key} className="mb-3">
              <label className="label text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1 block">{lbl}</label>
              <input
                className="input h-10 text-xs"
                type={type}
                value={form[key]}
                placeholder={key === 'password' && user ? 'Leave blank' : ''}
                onChange={(e) =>
                  setForm((p) => ({ ...p, [key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={submit}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (user ? "Updating..." : "Adding...") : (user ? "Update" : "Add")}
          </button>

          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}

export default function TeamPage() {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    function loadUsers() {
      api.get(`/users/attendance?date=${date}`).then((r) => setUsers(r.data));
    }

    setLoading(true);
    loadUsers();
    setLoading(false);

    window.addEventListener("refresh-team", loadUsers);
    return () => window.removeEventListener("refresh-team", loadUsers);
  }, [date]);

  if (loading) return <Loading text="wait a while its loading..." />;

  async function downloadSample() {
    try {
      const res = await api.get("/users/sample-csv", {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", "users_sample.csv");

      document.body.appendChild(link);
      link.click();
      link.remove();

    } catch (err) {
      toast.error("Failed to download sample CSV");
    }
  }

  async function confirmDelete() {
    try {
      await api.delete(`/users/${deleteUser.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      toast.success("User removed");
    } catch (e) {
      toast.error("Delete failed");
    }
    setDeleteUser(null);
  }

  async function uploadUsers(e) {
    const file = e.target.files[0]
    if (!file) {
      toast.error("Please select a CSV file")
      return
    }
    const form = new FormData()
    form.append("file", file)
    try {
      await api.post("/users/upload", form)
      toast.success("Users uploaded successfully")
      const r = await api.get(`/users/attendance?date=${date}`)
      setUsers(r.data)
    } catch (err) {
      toast.error("Upload failed")
    }
  }

  const tcs = users.filter((u) => u.role === "TELECALLER");
  const presentTcs = tcs.filter((u) => u.isPresent);
  const assocs = users.filter((u) => u.role === "ASSOCIATE");
  const presentAssocs = assocs.filter(u => u.isPresent);

  const renderGroup = (title, list, icon, colorClass) => (
    <div className="card bg-s1/30 border-border/40 mb-6">
      <div className={`text-[11px] font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${colorClass}`}>
        <span className="text-lg">{icon}</span>
        {title} ({list.length})
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {list.map((u) => {
          const cfg = u.isOnline
            ? AVAIL_CFG[u.availability] || AVAIL_CFG.AVAILABLE
            : AVAIL_CFG.OFFLINE;

          const isToday = date === new Date().toISOString().split('T')[0];
          const statusText = isToday
            ? (u.isOnline ? cfg.label : (u.isPresent ? 'Present Today' : 'Absent'))
            : (u.isPresent ? 'Present' : 'Absent');

          const statusColor = isToday && u.isOnline ? cfg.dot : (u.isPresent ? '#10b981' : '#475569');

          return (
            <div
              key={u.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${u.isPresent ? "bg-emerald-500/5 border-emerald-500/20" : "bg-s2 border-border/50 opacity-70"}`}
            >
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-xs font-extrabold text-blue-300">
                {u.name[0]}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate text-slate-200">{u.name}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full" style={{ backgroundColor: statusColor }} />
                  {statusText}
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => setEditingUser(u)}
                  className="w-7 h-7 rounded-lg bg-s2 border border-border flex items-center justify-center text-xs hover:bg-s3 transition-colors"
                >
                  ✏️
                </button>
                <button
                  onClick={() => setDeleteUser(u)}
                  className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-xs opacity-50 hover:opacity-100 transition-colors"
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
        {list.length === 0 && (
          <div className="col-span-full py-6 text-center text-slate-600 font-bold italic text-[10px] uppercase tracking-widest">
            No users in this list
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="pb-10">

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Team & Attendance
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track daily attendance and manage your team
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              onClick={() => setModal("TELECALLER")}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors"
            >
              ➕ Add Telecaller
            </button>

            <button
              onClick={() => setModal("ASSOCIATE")}
              className="px-4 py-2 bg-s2 border border-border text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors"
            >
              ➕ Add Associate
            </button>
            <div className="h-6 w-px bg-border mx-2"></div>
            <div className="flex items-center gap-2 bg-s2 border border-border px-3 py-1.5 rounded-xl">
              <span className="text-xs font-bold text-slate-400">Date:</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent text-sm font-bold text-white focus:outline-none [color-scheme:dark]"
              />
            </div>
          </div>
        </div>

        <div className="card w-full lg:w-96 shrink-0 border-blue-500/10">
          <div className="text-sm font-bold mb-3 flex items-center gap-2 text-slate-300">
            <span>📤 Bulk Upload</span>
            <span className="text-[10px] text-slate-500 font-normal">(CSV)</span>
          </div>

          <input
            type="file"
            accept=".csv"
            onChange={uploadUsers}
            className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-4 file:rounded-xl file:border-0 file:text-[11px] file:font-semibold file:bg-blue-600/10 file:text-blue-400 hover:file:bg-blue-600/20 mb-4 cursor-pointer"
          />

          <button
            onClick={downloadSample}
            className="text-[11px] text-blue-400 hover:text-blue-300 font-bold uppercase tracking-wider"
          >
            Download Sample CSV
          </button>
        </div>
      </div>

      {/* ATTENDANCE SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card border-blue-500/10">
          <div className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2 flex items-center justify-between">
            <span>Total TCs</span>
            <span className="w-6 h-6 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">🎧</span>
          </div>
          <div className="text-2xl font-black text-slate-200">{tcs.length}</div>
        </div>
        <div className="card border-emerald-500/10">
          <div className="text-[10px] font-black tracking-widest text-emerald-500/70 uppercase mb-2 flex items-center justify-between">
            <span>Present TCs</span>
            <span className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">✔️</span>
          </div>
          <div className="text-2xl font-black text-emerald-400">{presentTcs.length} <span className="text-xs text-emerald-500/50">({tcs.length ? Math.round((presentTcs.length / tcs.length) * 100) : 0}%)</span></div>
        </div>

        <div className="card border-amber-500/10">
          <div className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2 flex items-center justify-between">
            <span>Total Assocs</span>
            <span className="w-6 h-6 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">🤝</span>
          </div>
          <div className="text-2xl font-black text-slate-200">{assocs.length}</div>
        </div>
        <div className="card border-emerald-500/10">
          <div className="text-[10px] font-black tracking-widest text-emerald-500/70 uppercase mb-2 flex items-center justify-between">
            <span>Present Assocs</span>
            <span className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">✔️</span>
          </div>
          <div className="text-2xl font-black text-emerald-400">{presentAssocs.length} <span className="text-xs text-emerald-500/50">({assocs.length ? Math.round((presentAssocs.length / assocs.length) * 100) : 0}%)</span></div>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-0.5 flex-1 bg-border/30"></div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-2">
              Telecallers Workflow
            </h2>
            <div className="h-0.5 flex-1 bg-border/30"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderGroup("Present Today", tcs.filter(u => u.isPresent), "🎧", "text-emerald-400")}
            {renderGroup("Absent Today", tcs.filter(u => !u.isPresent), "🔇", "text-slate-500")}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-0.5 flex-1 bg-border/30"></div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 flex items-center gap-2">
              Associates Workflow
            </h2>
            <div className="h-0.5 flex-1 bg-border/30"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderGroup("Present Today", assocs.filter(u => u.isPresent), "🤝", "text-emerald-400")}
            {renderGroup("Absent Today", assocs.filter(u => !u.isPresent), "🔇", "text-slate-500")}
          </div>
        </div>
      </div>

      {modal && (
        <UserModal
          role={modal}
          onClose={() => setModal(null)}
          onSaved={(u) => setUsers((p) => [...p, u])}
        />
      )}

      {editingUser && (
        <UserModal
          role={editingUser.role}
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSaved={(u) => setUsers((p) => p.map(user => user.id === u.id ? u : user))}
        />
      )}

      <ConfirmModal
        open={!!deleteUser}
        onCancel={() => setDeleteUser(null)}
        onConfirm={confirmDelete}
      />

    </div>
  );
}