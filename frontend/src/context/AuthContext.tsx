import React, { createContext, useContext, useState } from "react";

export interface UserInfo {
  id: string;
  fullName: string;
  email: string;
  role: "patient" | "staff";
}

interface AuthCtx {
  user: UserInfo | null;
  token: string | null;
  loginSuccess: (token: string, user: UserInfo) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("afya_token"));
  const [user, setUser] = useState<UserInfo | null>(() => {
    const raw = localStorage.getItem("afya_user");
    return raw ? JSON.parse(raw) : null;
  });

  const loginSuccess = (t: string, u: UserInfo) => {
    localStorage.setItem("afya_token", t);
    localStorage.setItem("afya_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("afya_token");
    localStorage.removeItem("afya_user");
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, token, loginSuccess, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

