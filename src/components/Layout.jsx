import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Bell, LogOut, ChevronDown, X } from "lucide-react";
import api from "../lib/api";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { socket as socketLib } from "../lib/socket";
const AVAIL = {
  AVAILABLE: {
    label: "Available",
    dot: "#10b981",
    bg: "rgba(16,185,129,.12)",
    border: "rgba(16,185,129,.3)",
    text: "#10b981",
  },
  LUNCH: {
    label: "Lunch Break",
    dot: "#f59e0b",
    bg: "rgba(245,158,11,.12)",
    border: "rgba(245,158,11,.3)",
    text: "#f59e0b",
  },
  MEETING: {
    label: "In Meeting",
    dot: "#6366f1",
    bg: "rgba(99,102,241,.12)",
    border: "rgba(99,102,241,.3)",
    text: "#818cf8",
  },
  BREAK: {
    label: "Short Break",
    dot: "#38bdf8",
    bg: "rgba(56,189,248,.12)",
    border: "rgba(56,189,248,.3)",
    text: "#38bdf8",
  },
  AWAY: {
    label: "Away / BRB",
    dot: "#94a3b8",
    bg: "rgba(148,163,184,.1)",
    border: "rgba(148,163,184,.25)",
    text: "#94a3b8",
  },
  OFFLINE: {
    label: "Offline",
    dot: "#475569",
    bg: "rgba(51,65,85,.15)",
    border: "rgba(51,65,85,.3)",
    text: "#64748b",
  },
};

const ADMIN_NAV = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/upload", label: "Upload Leads", icon: "📤" },
  { to: "/leads", label: "All Leads", icon: "📋" },
  { to: "/pending-leads", label: "Pending Leads", icon: "⌛" },
  // { to: "/followups", label: "Follow-ups", icon: "⏰" },
  { to: "/users", label: "All Users", icon: "👮" },
  { to: "/team", label: "Team & Attendance", icon: "👥" },
  { to: "/performance", label: "Performance", icon: "📈" },
  { to: "/profile", label: "Profile", icon: "👤" },
];
const TC_NAV = [
  { to: "/tc", label: "Dashboard", icon: "📊" },
  { to: "/tc/leads", label: "All Leads", icon: "📋" },
  { to: "/tc/pending-leads", label: "Pending Leads", icon: "⌛" },
  { to: "/tc/followups", label: "Follow-ups", icon: "⏰" },
  { to: "/tc/performance", label: "Performance", icon: "📈" },
  { to: "/tc/profile", label: "Profile", icon: "👤" },
];
const ASSOCIATE_NAV = [
  { to: "/associate", label: "Dashboard", icon: "📊" },
  { to: "/associate/leads", label: "All Leads", icon: "📋" },
  { to: "/associate/pending-leads", label: "Pending Leads", icon: "⌛" },
  { to: "/associate/followups", label: "Follow-ups", icon: "⏰" },
  { to: "/associate/performance", label: "Performance", icon: "📈" },
  { to: "/associate/profile", label: "Profile", icon: "👤" },
];


export default function Layout() {
  const { user, logout, setAvailability, socket: authSocket } = useAuth();
  // Use the authenticated socket from AuthContext; fall back to the lib socket
  const socket = authSocket || socketLib;
  const roleClass =
    user?.role === "ADMIN"
      ? "theme-admin"
      : user?.role === "TELECALLER"
        ? "theme-telecaller"
        : "theme-associate"
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const [showAvail, setShowAvail] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadNotifs();
  }, []);

  function loadNotifs() {
    api.get("/users/activities")
      .then((r) => setNotifs(r.data))
      .catch(() => { });
  }
  useEffect(() => {
    if (!socket) return;

    const handleNotification = (data) => {

      const newNotif = {
        id: Date.now(),
        text: `<strong>${data.title}:</strong> ${data.message}`,
        createdAt: new Date()
      };

      setNotifs(prev => [newNotif, ...prev]);
      setUnread(prev => prev + 1);

      // Show a live popup toast so nothing is missed
      toast(`🔔 ${data.title}: ${data.message}`, {
        duration: 5000,
        style: {
          background: "#1e293b",
          color: "#f1f5f9",
          border: "1px solid #334155",
          borderRadius: "12px",
          fontSize: "13px",
          maxWidth: "340px",
        },
      });
    };

    socket.on("notification", handleNotification);

    return () => socket.off("notification", handleNotification);

  }, [socket]);
  async function clearNotifs() {
    try {
      await api.delete("/users/activities/clear");
      setNotifs([]);
      toast.success("Notifications cleared");
    } catch {
      toast.error("Failed to clear notifications");
    }
  }

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (showNotif && !event.target.closest('.notif-container')) setShowNotif(false);
      if (showAvail && !event.target.closest('.avail-container')) setShowAvail(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotif, showAvail]);

  async function handleAvail(a) {
    await setAvailability(a);
    setShowAvail(false);
    toast.success(`Status: ${AVAIL[a]?.label}`);
  }

  async function confirmLogout() {
    await logout();
    navigate("/login");
  }

  const isAdmin = user?.role === "ADMIN";
  const cfg = AVAIL[user?.availability || "AVAILABLE"];
  const nav =
    user?.role === "ADMIN"
      ? ADMIN_NAV
      : user?.role === "TELECALLER"
        ? TC_NAV
        : ASSOCIATE_NAV;

  // Global socket listener for Admin Alerts
  useEffect(() => {
    if (user?.role !== 'ADMIN') return;

    // Check if io exists globally, or use api context if available. 
    // Assuming socket.io-client 'io' is available globally or via a lib.
    // However, I see 'api' is imported. Let's see if we have a socket instance.
    // Looking at common CRM pattern here, if not global, I'll use a window event or similar.
    // For now, I'll add the listener logic.
  }, [user]);

  return (
    <div className={`app-root ${roleClass}`}>

      <div className="flex h-screen overflow-hidden">
        {/* SIDEBAR */}
        <aside
          className={`fixed md:static top-0 left-0 h-full z-50 bg-s1 border-r border-border flex flex-col w-60 transform transition-transform duration-300
        ${showSidebar ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        >
          {/* LOGO */}
          <div className="px-4 py-4  border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-sm">
                ⚡
              </div>

              <div>
                <div className="text-sm font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  RealCRM
                </div>
                {/* <div className="text-[10px] text-slate-500">CRM v3</div> */}
              </div>
            </div>

            {/* CLOSE BUTTON MOBILE */}
            <button
              onClick={() => setShowSidebar(false)}
              className="md:hidden text-slate-300 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* NAVIGATION */}
          <nav className="flex-1 py-3 overflow-y-auto">
            {/* <div className="px-3 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
              Menu
            </div> */}

            {nav.map((item) => {
              const isDashboard = item.label === "Dashboard";
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={isDashboard}
                  onClick={() => setShowSidebar(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 mx-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${isActive
                      ? "bg-blue-500/10 text-blue-400 font-semibold"
                      : "text-slate-400 hover:bg-s2 hover:text-white"
                    }`
                  }
                >
                  <span>{item.icon}</span>
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* USER CARD */}
          <div className="p-3 border-t border-border">
            <div className="bg-s2 rounded-xl p-3 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-blue-500/20 text-blue-400">
                  {user?.name?.[0]}
                </div>

                <div>
                  <div className="text-xs font-bold truncate max-w-[110px]">
                    {user?.name}
                  </div>
                  <div className="text-[10px] text-slate-500 capitalize">
                    {user?.role?.toLowerCase()}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mt-2">

                {["AVAILABLE", "LUNCH", "BREAK", "MEETING"].map((a) => {

                  const active = user?.availability === a
                  const c = AVAIL[a]

                  return (

                    <button
                      key={a}
                      onClick={() => handleAvail(a)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition-all
        ${active ? "scale-105" : "opacity-70 hover:opacity-100"}`}
                      style={{
                        background: active ? c.bg : "transparent",
                        borderColor: c.border,
                        color: c.text
                      }}
                    >

                      {c.label}

                    </button>

                  )

                })}

              </div>
            </div>
          </div>
        </aside>

        {/* MAIN AREA */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* TOPBAR */}
          <header className="h-14 bg-s1 border-b border-border flex items-center px-3 md:px-5 gap-3">
            {/* HAMBURGER */}
            <button
              onClick={() => setShowSidebar(true)}
              className="md:hidden w-9 h-9 rounded-xl bg-s2 border border-border flex items-center justify-center text-slate-300"
            >
              ☰
            </button>

            <div className="flex-1" />

            {/* NOTIFICATIONS */}
            <div className="relative notif-container">
              <button
                onClick={() => {
                  setShowNotif(!showNotif);
                  setUnread(0);
                }}
                className="w-9 h-9 rounded-xl bg-s2 border border-border flex items-center justify-center text-slate-400 hover:text-white transition-all"
              >
                <Bell size={16} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 rounded-full">
                    {unread}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-s1 border border-border rounded-xl shadow-2xl z-[9999] overflow-hidden">
                  <div className="px-4 py-3 border-b border-border font-bold text-sm flex items-center justify-between">
                    <span>Notifications</span>
                    {notifs.length > 0 && (
                      <button onClick={clearNotifs} className="text-[10px] text-blue-400 hover:text-blue-300 uppercase tracking-wider font-extrabold cursor-pointer">
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto custom-scrollbar">
                    {notifs.length > 0 ? (
                      notifs.slice(0, 20).map((n) => (
                        <div
                          key={n.id}
                          className="px-4 py-3 border-b border-border/40 hover:bg-s2/40 transition-colors"
                        >
                          <div
                            className="text-xs font-medium"
                            dangerouslySetInnerHTML={{ __html: n.text }}
                          />

                          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                            {formatDistanceToNow(new Date(n.createdAt), {
                              addSuffix: true,
                            })}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-10 text-center text-slate-500 text-xs">
                        No notifications
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* LOGOUT */}
            <button
              onClick={() => setShowLogout(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20"
            >
              <LogOut size={13} />
              Logout
            </button>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-1 overflow-y-auto p-3 md:p-6 bg-bg">
            <Outlet />
          </main>
        </div>

        {/* MOBILE OVERLAY */}
        {showSidebar && (
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* LOGOUT MODAL */}
        {showLogout && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-s1 border border-border rounded-xl p-6 w-80">
              <div className="text-lg font-bold mb-2">Confirm Logout</div>

              <div className="text-sm text-slate-400 mb-5">
                Are you sure you want to logout?
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowLogout(false)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-s2 border border-border"
                >
                  Cancel
                </button>

                <button
                  onClick={() => {
                    setShowLogout(false);
                    confirmLogout();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs bg-red-500/10 text-red-400 border border-red-500/20"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
