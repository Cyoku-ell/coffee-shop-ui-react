import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Home from "../Pages/Home";
import MenuDetail from "../Pages/MenuDetail";
import Cart from "../Pages/Cart";
import MenuManagement from "../Pages/owner/MenuManagement";
import CreateMenu from "../Pages/owner/CreateMenu";
import EditMenu from "../Pages/owner/EditMenu";
import Orders from "../Pages/owner/Orders";
import Dashboard from "../Pages/owner/Dashboard";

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
        {/* Halaman cart */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute role="user">
              <Cart />
            </ProtectedRoute>
          }
        />

        {/* Halaman Owner */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute role="owner">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/menus"
          element={
            <ProtectedRoute role="owner">
              <MenuManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/menus/create"
          element={
            <ProtectedRoute role="owner">
              <CreateMenu />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/menus/:id/edit"
          element={
            <ProtectedRoute role="owner">
              <EditMenu />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/orders"
          element={
            <ProtectedRoute role="owner">
              <Orders />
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
