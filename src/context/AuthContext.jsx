import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [roles, setRoles] = useState(() => {
    const savedRoles = localStorage.getItem("roles");
    return savedRoles ? JSON.parse(savedRoles) : [];
  });

  const [loading, setLoading] = useState(false);

  // Login
  const login = async (credentials) => {
    const response = await api.post("/login", credentials);

    const { access_token, user, roles } = response.data;

    localStorage.setItem("access_token", access_token);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("roles", JSON.stringify(roles));

    setUser(user);
    setRoles(roles);

    return response.data;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post("/register", userData);

    return response;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/logout");
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      localStorage.removeItem("roles");

      setUser(null);
      setRoles([]);
    }
  };

  const isAuthenticated = !!user;

  const isOwner = roles.includes("owner");
  const isUser = roles.includes("user");

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        loading,
        setLoading,
        login,
        register,
        logout,
        isAuthenticated,
        isOwner,
        isUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook untuk menggunakan AuthContext
export function useAuth() {
  return useContext(AuthContext);
}
