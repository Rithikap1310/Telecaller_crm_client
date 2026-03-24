import { useState, useEffect } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function LeadModal({ lead, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
    source: "OTHER",
    sourceDetail: "",
    status: "NEW",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lead) {
      setForm({
        name: lead.name || "",
        phone: lead.phone || "",
        email: lead.email || "",
        location: lead.location || "",
        source: lead.source || "OTHER",
        sourceDetail: lead.sourceDetail || "",
        status: lead.status || "NEW",
      });
    }
  }, [lead]);

  async function submit() {
    if (!form.name || !form.phone) {
      toast.error("Name and Phone are required");
      return;
    }

    setLoading(true);

    try {
      let res;
      if (lead) {
        res = await api.patch(`/leads/${lead.id}`, form);
        toast.success("Lead updated");
      } else {
        res = await api.post("/leads", form);
        toast.success("Lead created");
      }

      onSaved(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error saving lead");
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
      <div className="bg-s1 border border-bord2 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-extrabold text-lg">
            {lead ? "Edit Lead" : "Add Lead"}
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white">
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">Name *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Phone *</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Email</label>
            <input
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Location</label>
            <input
              className="input"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Source</label>
              <select
                className="input"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
              >
                <option value="WEBSITE">Website</option>
                <option value="SOCIAL_MEDIA">Social Media</option>
                <option value="REFERRAL">Referral</option>
                <option value="WALK_IN">Walk In</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="NEW">New</option>
                <option value="HOT">Hot</option>
                <option value="WARM">Warm</option>
                <option value="COLD">Cold</option>
                <option value="LATER">Later</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Source Detail</label>
            <input
              className="input"
              value={form.sourceDetail}
              onChange={(e) => setForm({ ...form, sourceDetail: e.target.value })}
            />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={submit} disabled={loading} className="btn-primary">
            {loading ? "Saving..." : lead ? "Update" : "Add"}
          </button>
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
