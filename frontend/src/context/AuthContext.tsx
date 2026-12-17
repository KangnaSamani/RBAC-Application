
import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser } from "../services/authService";

interface User {
  user_id: number;
  full_name: string;
  email: string;
}

type PermissionAction = "add" | "view" | "update" | "delete";

interface PagePermission {
  add: boolean;
  view: boolean;
  update: boolean;
  delete: boolean;
}

interface Permissions {
  [pageName: string]: PagePermission;
}

interface AuthContextType {
  user: User | null;
  permissions: Permissions;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  hasPermission: (pageName: string, action: PermissionAction) => boolean;
  login: (token: string, user: User) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Permissions>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check authentication and load permissions on application refresh
  useEffect(() => {
    const verifyUser = async () => {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const result = await getCurrentUser();

        setUser(result.user);
        setPermissions(result.permissions || {});
        setIsAdmin(result.is_admin === true);

        sessionStorage.setItem("user", JSON.stringify(result.user));
      } catch (error) {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("user");
        setUser(null);
        setPermissions({});
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Login and fetch the user's effective permissions
  const login = async (token: string, user: User) => {
    sessionStorage.setItem("access_token", token);
    sessionStorage.setItem("user", JSON.stringify(user));

    try {
      const result = await getCurrentUser();

      setUser(result.user);
      setPermissions(result.permissions || {});
      setIsAdmin(result.is_admin === true);
    } catch (error) {
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("user");
      setUser(null);
      setPermissions({});
      setIsAdmin(false);
      throw error;
    }
  };

  // Logout and clear authentication data
  const logout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    setUser(null);
    setPermissions({});
    setIsAdmin(false);
  };

  // Check whether the user has a particular permission
  const hasPermission = (
    pageName: string,
    action: PermissionAction
  ): boolean => {
    return permissions[pageName]?.[action] === true;
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        isAdmin,
        isAuthenticated,
        loading,
        hasPermission,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
