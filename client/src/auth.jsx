import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { api, setToken } from "./api.js";

const USER_KEY = "moviewatchlist.user";

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const saveSession = (session) => {
    setToken(session.token);
    localStorage.setItem(USER_KEY, JSON.stringify(session.user));
    setUser(session.user);
  };

  // pages call this when the API answers 401 (expired token or deleted user)
  const clearSession = useCallback(() => {
    setToken(null);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    saveSession(res.data);
    return res.data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    saveSession(res.data);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // the local session is cleared even if the server is unreachable
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, login, register, logout, clearSession }),
    [user, login, register, logout, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
