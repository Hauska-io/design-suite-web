import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { UserProfile } from "../../api/types/auth.types";
import { toast } from "sonner";
import { useProfile, useValidateToken, useLogout } from "@/hooks/useAuth";

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserProfile | null;
  loading: boolean;
  setUser: (user: UserProfile | null) => void;
  setAuthenticated: (value: boolean) => void;
  logout: () => void;
  checkTokenValidity: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const { refetch: refetchTokenValidity } = useValidateToken();

  const {
    data: profileData,
    isError: profileError,
    refetch: refetchProfile,
  } = useProfile();

  const { mutate: logoutMutation } = useLogout();

  useEffect(() => {
    const handleTokenChange = () => {
      const token = localStorage.getItem("token");
      if (token) {
        // Token exists, check validity and update state
        checkTokenValidity();
      } else {
        // No token, update state
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
      }
    };

    // Initial check
    handleTokenChange();

    // Listen for storage events (in case token is set from another tab)
    window.addEventListener("storage", handleTokenChange);
    return () => window.removeEventListener("storage", handleTokenChange);
  }, []);

  useEffect(() => {
    // Check if we were auto-logged out
    const autoLogout = sessionStorage.getItem("autoLogout");
    if (autoLogout === "true") {
      toast.error("Your session has expired. Please login again.");
      sessionStorage.removeItem("autoLogout");
    }
  }, []);

  // Update authentication state when profile data changes
  useEffect(() => {
    if (profileData?.data) {
      setUser(profileData.data);
      setIsAuthenticated(true);
      setLoading(false);
    } else if (profileError) {
      setIsAuthenticated(false);
      setUser(null);
      setLoading(false);
    }
  }, [profileData, profileError]);

  // When location changes and we're on a protected route, validate token again
  useEffect(() => {
    // Skip token validation on auth pages
    const isAuthPage = ["/login", "/register", "/forgot-password"].some(
      (path) => location.pathname.startsWith(path)
    );

    if (isAuthenticated && !isAuthPage && localStorage.getItem("token")) {
      checkTokenValidity();
    }
  }, [location.pathname]);

  const handleInvalidToken = () => {
    // Clear token and update state
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUser(null);
    setLoading(false);

    // Redirect to login if not already on an auth page
    const isAuthPage = ["/login", "/register", "/forgot-password"].some(
      (path) => location.pathname.startsWith(path)
    );

    if (!isAuthPage) {
      toast.error("Your session has expired. Please login again.");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    }
  };

  const checkTokenValidity = async () => {
    try {
      const result = await refetchTokenValidity();
      const isValid = result.data === true;

      if (isValid) {
        await refetchProfile();
        setIsAuthenticated(true);
      } else {
        handleInvalidToken();
      }

      return isValid;
    } catch (error) {
      handleInvalidToken();
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutMutation(undefined, {
      onSuccess: () => {
        setIsAuthenticated(false);
        setUser(null);
        navigate("/login");
        toast.success("Logged out successfully");
      },
      onError: () => {
        setIsAuthenticated(false);
        setUser(null);
        navigate("/login");
      },
    });
  };

  const setAuthenticated = (value: boolean) => {
    setIsAuthenticated(value);
    if (value) {
      refetchProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        setUser,
        setAuthenticated,
        logout,
        checkTokenValidity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
