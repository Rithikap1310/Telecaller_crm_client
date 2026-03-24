import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import Loading from "../components/Loading";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Fingerprint,
  Lock,
  ShieldCheck,
  RefreshCw,
  Phone,
} from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    dob: user?.dob ? new Date(user.dob).toISOString().split("T")[0] : "",
    gender: user?.gender || "",
    aadhaarNum: user?.aadhaarNum || "",
    panNum: user?.panNum || "",
    bankName: user?.bankName || "",
    branch: user?.branch || "",
    accountHolder: user?.accountHolder || "",
    bankAccount: user?.bankAccount || "",
    ifscCode: user?.ifscCode || "",
    nomineeName: user?.nomineeName || "",
    nomineePhone: user?.nomineePhone || "",
  });

  async function handleSave() {
    setUpdating(true);
    try {
      await api.patch(`/users/${user.id}`, form);
      toast.success("Profile updated!");
      setIsEditing(false);
      window.location.reload();
    } catch (e) {
      toast.error("Failed to update profile");
    } finally {
      setUpdating(false);
    }
  }

  if (!user) {
    return <Loading text="Syncing profile security..." />;
  }

  return (
    <div className="max-w-5xl mx-auto pb-10">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
          Account Settings
        </h1>
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-slate-400 uppercase tracking-widest font-bold">
            View your identity and manage your contact details
          </p>
          <button
            onClick={() => {
              if (isEditing) handleSave();
              else setIsEditing(true);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isEditing ? "bg-emerald-500 text-white" : "bg-s2 border border-border text-blue-400 hover:text-white hover:bg-blue-600"}`}
          >
            {isEditing ? "Save Changes" : "Edit Profile"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PROFILE CARD */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/10 to-indigo-600/10 p-8 border-b border-border/50">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl font-black text-white shadow-2xl transition-transform group-hover:scale-105">
                    {user?.name?.[0]}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-s1 border-2 border-border flex items-center justify-center text-emerald-400 text-xs shadow-lg">
                    <ShieldCheck size={14} />
                  </div>
                </div>

                <div className="text-center md:text-left flex-1 min-w-0">
                  <h2 className="text-2xl font-black text-white truncate">
                    {user?.name}
                  </h2>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Mail size={14} className="text-slate-500" />
                      {user?.email}
                    </div>
                    <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                      {user?.role} ACCESS
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8">
              {/* PRIMARY CONTACT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      className="input h-11"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  ) : (
                    <div className="flex items-center gap-3 h-11 px-4 rounded-xl bg-s2/40 border border-border/50 text-slate-200 font-bold">
                      {user?.name}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      className="input h-11"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                    />
                  ) : (
                    <div className="flex items-center gap-3 h-11 px-4 rounded-xl bg-s2/40 border border-border/50 text-slate-200 font-bold">
                      {user?.phone || "—"}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Email Address
                  </label>
                  <div className="flex items-center gap-3 h-11 px-4 rounded-xl bg-bg border border-border/50 text-slate-500 font-bold opacity-60">
                    {user?.email}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Role & Access
                  </label>
                  <div className="flex items-center gap-3 h-11 px-4 rounded-xl bg-bg border border-border/50 text-slate-500 font-bold capitalize opacity-60">
                    {user?.role?.toLowerCase()} Access
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Gender
                  </label>
                  {isEditing ? (
                    <select
                      className="input h-11"
                      value={form.gender}
                      onChange={(e) =>
                        setForm({ ...form, gender: e.target.value })
                      }
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  ) : (
                    <div className="text-sm font-bold text-slate-300 h-11 flex items-center px-4 rounded-xl bg-s2/20 border border-border/30">
                      {user?.gender || "Not Specified"}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Date of Birth
                  </label>
                  {isEditing ? (
                    <input
                      className="input h-11"
                      type="date"
                      value={form.dob}
                      onChange={(e) =>
                        setForm({ ...form, dob: e.target.value })
                      }
                    />
                  ) : (
                    <div className="text-sm font-bold text-slate-300 h-11 flex items-center px-4 rounded-xl bg-s2/20 border border-border/30">
                      {user?.dob && !isNaN(new Date(user.dob).getTime())
                        ? new Date(user.dob).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                        : "Not Set"}
                    </div>
                  )}
                </div>
              </div>

              {/* IDENTITY & BANKING */}
              {/* <div className="pt-6 border-t border-border/30 space-y-6">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Identity & Banking Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Aadhaar Card
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.aadhaarNum}
                        onChange={(e) =>
                          setForm({ ...form, aadhaarNum: e.target.value })
                        }
                        placeholder="12-digit number"
                      />
                    ) : (
                      <div className="text-sm font-mono text-slate-300">
                        {user?.aadhaarNum || "Not Linked"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      PAN Card
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.panNum}
                        onChange={(e) =>
                          setForm({ ...form, panNum: e.target.value })
                        }
                        placeholder="PAN Number"
                      />
                    ) : (
                      <div className="text-sm font-mono text-slate-300">
                        {user?.panNum || "Not Linked"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Bank Name
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.bankName}
                        onChange={(e) =>
                          setForm({ ...form, bankName: e.target.value })
                        }
                      />
                    ) : (
                      <div className="text-sm text-slate-300">
                        {user?.bankName || "—"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Account Number
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.bankAccount}
                        onChange={(e) =>
                          setForm({ ...form, bankAccount: e.target.value })
                        }
                      />
                    ) : (
                      <div className="text-sm font-mono text-slate-300">
                        {user?.bankAccount || "—"}
                      </div>
                    )}
                  </div>
                </div>
              </div> */}

              {/* NOMINEE */}
              {/* <div className="pt-6 border-t border-border/30 space-y-6">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Nominee Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Nominee Name
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.nomineeName}
                        onChange={(e) =>
                          setForm({ ...form, nomineeName: e.target.value })
                        }
                      />
                    ) : (
                      <div className="text-sm text-slate-300">
                        {user?.nomineeName || "Not Set"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Nominee Phone
                    </label>
                    {isEditing ? (
                      <input
                        className="input h-11"
                        value={form.nomineePhone}
                        onChange={(e) =>
                          setForm({ ...form, nomineePhone: e.target.value })
                        }
                      />
                    ) : (
                      <div className="text-sm text-slate-300">
                        {user?.nomineePhone || "—"}
                      </div>
                    )}
                  </div>
                </div>
              </div> */}

              <div className="pt-6 border-t border-border/30">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-s2/30 border border-border/50">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                      System User ID
                    </div>
                    <div className="font-mono text-xs text-slate-400">
                      {user?.id}
                    </div>
                  </div>
                  <Fingerprint className="text-slate-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECURITY PANEL */}
        <div className="space-y-6">
          <div className="card flex flex-col justify-center text-center p-6 max-w-sm w-full mx-auto">
            <h3 className="text-sm font-black flex items-center justify-center gap-2 mb-4 uppercase tracking-wider">
              <Lock size={18} className="text-blue-400" />
              Password Recovery
            </h3>

            <p className="text-[11px] text-slate-500 mb-6 leading-relaxed">
              To update your password, we will send a secure reset link to your
              registered email address.
            </p>

            <button
              onClick={async () => {
                try {
                  setUpdating(true);
                  await api.post("/auth/forgot-password", {
                    email: user?.email,
                  });
                  toast.success("Reset link sent to your email!");
                } catch {
                  toast.error("Failed to send reset link");
                } finally {
                  setUpdating(false);
                }
              }}
              disabled={updating}
              className="w-full h-12 rounded-xl bg-blue-600 text-white font-black text-xs hover:bg-blue-500 transition-all flex items-center justify-center gap-2"
            >
              {updating ? (
                <RefreshCw className="animate-spin" size={14} />
              ) : (
                "Send Reset Link"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
