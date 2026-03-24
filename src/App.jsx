// import { Routes, Route, Navigate } from 'react-router-dom'
// import { AuthProvider, useAuth } from './context/AuthContext'
// import LoginPage from './pages/LoginPage'
// import Layout from './components/Layout'
// import Dashboard from './pages/Dashboard'
// import LeadsPage from './pages/LeadsPage'
// import UploadPage from './pages/UploadPage'
// import TeamPage from './pages/TeamPage'
// import PerformancePage from './pages/PerformancePage'
// import TcDashboard from './pages/TcDashboard'
// import AssocDashboard from './pages/AssocDashboard'
// import { socket } from "./lib/socket";
// function PrivateRoute({ children, roles }) {
//   const { user, loading } = useAuth()
//   if (loading) return <div className="flex items-center justify-center h-screen bg-bg text-slate-400">Loading...</div>
//   if (!user) return <Navigate to="/login" replace />
//   if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
//   return children
// }

// window.addEventListener("beforeunload", () => {
//   socket.disconnect();
// });
// function AppRoutes() {
//   const { user } = useAuth()
//   const defaultPath = user?.role === 'TELECALLER' ? '/tc' : user?.role === 'ASSOCIATE' ? '/associate' : '/'
//   return (
//     <Routes>
//       <Route path="/login" element={user ? <Navigate to={defaultPath} /> : <LoginPage />} />
//       <Route path="/" element={<PrivateRoute roles={['ADMIN']}><Layout /></PrivateRoute>}>
//         <Route index element={<Dashboard />} />
//         <Route path="leads" element={<LeadsPage />} />
//         <Route path="upload" element={<UploadPage />} />
//         <Route path="team" element={<TeamPage />} />
//         <Route path="performance" element={<PerformancePage />} />
//       </Route>
//       <Route path="/tc" element={<PrivateRoute roles={['TELECALLER']}><Layout /></PrivateRoute>}>
//         <Route index element={<TcDashboard />} />
//       </Route>
//       <Route path="/associate" element={<PrivateRoute roles={['ASSOCIATE']}><Layout /></PrivateRoute>}>
//         <Route index element={<AssocDashboard />} />
//       </Route>
//       <Route path="*" element={<Navigate to={user ? defaultPath : '/login'} replace />} />
//     </Routes>
//   )
// }

// export default function App() {
//   return <AuthProvider><AppRoutes /></AuthProvider>
// }

import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import LoginPage from "./pages/LoginPage";
import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import LeadsPage from "./pages/LeadsPage";
import UploadPage from "./pages/UploadPage";
import TeamPage from "./pages/TeamPage";
import UsersPage from "./pages/UsersPage";
import PerformancePage from "./pages/PerformancePage";

import TcDashboard from "./pages/TcDashboard";
import AssocDashboard from "./pages/AssocDashboard";
import FollowupsPage from "./pages/FollowupsPage";
import PendingLeadsPage from "./pages/PendingLeadsPage";

import ProfilePage from "./pages/ProfilePage";
import toast from "react-hot-toast";
import { socket } from "./lib/socket";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import PasswordChangePage from "./pages/PasswordChangePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";


function PrivateRoute({ children, roles }) {

  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-bg text-slate-400">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}


// Detect browser close
window.addEventListener("beforeunload", () => {
  socket.disconnect();
});

function AppRoutes() {

  const { user } = useAuth();

  const defaultPath =
    user?.role === "TELECALLER"
      ? "/tc"
      : user?.role === "ASSOCIATE"
        ? "/associate"
        : "/";

  return (
    <Routes>

      <Route
        path="/login"
        element={user ? <Navigate to={defaultPath} /> : <LoginPage />}
      />

      {/* ================= PUBLIC RECOVERY ================= */}
      <Route
        path="/forgot-password"
        element={user ? <Navigate to={defaultPath} /> : <ForgotPasswordPage />}
      />
      <Route
        path="/reset-password"
        element={user ? <Navigate to={defaultPath} /> : <ResetPasswordPage />}
      />

      {/* ================= PASSWORD CHANGE ================= */}
      <Route
        path="/change-password"
        element={
          user?.mustChangePassword ? <PasswordChangePage /> : <Navigate to={defaultPath} />
        }
      />

      {/* ================= ADMIN ROUTES ================= */}
      <Route
        path="/"
        element={
          user?.mustChangePassword ? (
            <Navigate to="/change-password" />
          ) : (
            <PrivateRoute roles={["ADMIN"]}>
              <Layout />
            </PrivateRoute>
          )
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="pending-leads" element={<PendingLeadsPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="followups" element={<FollowupsPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>


      {/* ================= TELECALLER ROUTES ================= */}
      <Route
        path="/tc"
        element={
          user?.mustChangePassword ? (
            <Navigate to="/change-password" />
          ) : (
            <PrivateRoute roles={["TELECALLER"]}>
              <Layout />
            </PrivateRoute>
          )
        }
      >
        <Route index element={<TcDashboard />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="pending-leads" element={<PendingLeadsPage />} />
        <Route path="followups" element={<FollowupsPage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>


      {/* ================= ASSOCIATE ROUTES ================= */}
      <Route
        path="/associate"
        element={
          user?.mustChangePassword ? (
            <Navigate to="/change-password" />
          ) : (
            <PrivateRoute roles={["ASSOCIATE"]}>
              <Layout />
            </PrivateRoute>
          )
        }
      >
        <Route index element={<AssocDashboard />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="pending-leads" element={<PendingLeadsPage />} />
        <Route path="followups" element={<FollowupsPage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>


      <Route
        path="*"
        element={<Navigate to={user ? defaultPath : "/login"} replace />}
      />

    </Routes>
  );
}


function App() {

  // =========================
  // USER ACTIVITY DETECTION
  // =========================
  useEffect(() => {

    let timer;

    const resetTimer = () => {

      socket.emit("user:active");

      clearTimeout(timer);

      timer = setTimeout(() => {
        socket.emit("user:inactive");
      }, 15 * 60 * 1000);

    };

    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("keydown", resetTimer);
    window.addEventListener("click", resetTimer);

    resetTimer();

    return () => {
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
    };

  }, []);





  return (
    <AuthProvider>

      {/* Toast notification system */}
      <Toaster position="top-right" />

      <AppRoutes />

    </AuthProvider>
  );
}

export default App;