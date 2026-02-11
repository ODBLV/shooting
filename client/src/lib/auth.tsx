import { createContext, useContext, useCallback, useState } from "react";
import { login as apiLogin, logout as apiLogout } from "../api/auth";
import type { LoginCredentials } from "../types";

interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  active: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refetchUser: () => void;
}

function getStoredUser(): AuthUser | null {
  try {
    const token = localStorage.getItem("auth_token");
    const userStr = localStorage.getItem("auth_user");
    if (token && userStr) {
      return JSON.parse(userStr);
    }
  } catch {}
  return null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  isAdmin: false,
  login: async () => { throw new Error("Not initialized"); },
  logout: async () => {},
  refetchUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  const refetchUser = useCallback(() => {
    setUser(getStoredUser());
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await apiLogin(credentials);
    const authUser = response.user as AuthUser;
    setUser(authUser);
    return authUser;
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    window.location.href = "/login";
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: false,
        isAdmin: user?.role === "admin",
        login,
        logout,
        refetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
