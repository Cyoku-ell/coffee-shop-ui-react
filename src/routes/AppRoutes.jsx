import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Home from "../Pages/Home";
import MenuDetail from "../Pages/MenuDetail";

// Halaman sementara

function OwnerDashboard() {
  return <h1>Owner Dashboard</h1>;
}

// Melindungi halaman yang hanya boleh dibuka jika belum login
function GuestRoute({ children }) {
  const { isAuthenticated, isOwner } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isOwner ? "/owner/dashboard" : "/home"} replace />;
  }

  return children;
}

// Melindungi halaman yang membutuhkan login
function ProtectedRoute({ children, role }) {
  const { isAuthenticated, isOwner, isUser } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === "owner" && !isOwner) {
    return <Navigate to="/home" replace />;
  }

  if (role === "user" && !isUser) {
    return <Navigate to="/owner/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman awal */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Halaman Guest */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        {/* Halaman User */}
        <Route
          path="/home"
          element={
            <ProtectedRoute role="user">
              <Home />
            </ProtectedRoute>
          }
        />
   {/* Halaman detail menu */}
        <Route
          path="/menu/:id"
          element={
            <ProtectedRoute role="user">
              <MenuDetail />
            </ProtectedRoute>
          }
        />

        {/* Halaman Owner */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute role="owner">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Halaman tidak ditemukan */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
