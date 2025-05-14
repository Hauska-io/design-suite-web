import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import UploadCard from "./components/UploadCard";
import ResultCard from "./components/ResultCard";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ChatWidget } from "./components/ChatWidget";
import ConstellationCanvas from "./components/ConstellationCanvas";
import { Toaster } from "sonner";
import Joyride, { CallBackProps } from "react-joyride";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/lib/contexts/AuthContext";
import { joyrideSteps } from "./lib/constants";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

import { ZendeskChat } from "./components/ZendeskChat";

function ZendeskWrapper() {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleError = () => {
      setHasError(true);
      const zendeskScripts = document.querySelectorAll(
        'script[id="ze-snippet"]'
      );
      zendeskScripts.forEach((script) => {
        document.body.removeChild(script);
      });
    };

    window.addEventListener("error", handleError);
    return () => window.removeEventListener("error", handleError);
  }, []);

  if (hasError) {
    return null;
  }

  try {
    return <ZendeskChat />;
  } catch (e) {
    console.error("Error rendering Zendesk:", e);
    return null;
  }
}

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

function AppContent({ isDarkMode }: { isDarkMode: boolean }) {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const isPublicRoute =
    location.pathname === "/login" || location.pathname === "/register";

  const [processingTime, setProcessingTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [runTour, setRunTour] = useState(false);

  const [result, setResult] = useState<{
    inputImageUrl: string;
    resultImageUrl: string;
    status: "starting" | "processing" | "success";
  } | null>(null);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem("hasSeenJoyride");
    if (!hasSeenTour && !isPublicRoute && isAuthenticated) {
      const delay = setTimeout(() => {
        setRunTour(true);
      }, 2000);
      return () => clearTimeout(delay);
    }
  }, [isPublicRoute, isAuthenticated]);

  const handleTourCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === "finished" || status === "skipped") {
      localStorage.setItem("hasSeenJoyride", "true");
      setRunTour(false);
    }
  };

  if (loading && !isPublicRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      {!isPublicRoute && isAuthenticated && (
        <Joyride
          steps={joyrideSteps}
          run={runTour}
          continuous={true}
          showSkipButton={true}
          showProgress={true}
          styles={{
            options: {
              primaryColor: "#3B82F6",
              backgroundColor: isDarkMode ? "#1F2937" : "#FFFFFF",
              textColor: isDarkMode ? "#FFFFFF" : "#000000",
              width: 600,
              zIndex: 1000,
            },
          }}
          callback={handleTourCallback}
          locale={{ last: "Done" }}
        />
      )}

      <div className="relative min-h-screen flex flex-col">
        <ConstellationCanvas />
        <div className="relative flex-grow">
          <div className="container mx-auto px-4 py-8">
            <Header setRunTour={setRunTour} />
            <Routes>
              <Route
                path="/login"
                element={
                  isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
                }
              />
              <Route
                path="/register"
                element={
                  isAuthenticated ? (
                    <Navigate to="/" replace />
                  ) : (
                    <RegisterPage />
                  )
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="col-span-1">
                        <UploadCard
                          isLoading={isLoading}
                          setIsLoading={setIsLoading}
                          setResult={setResult}
                          result={result}
                          setProcessingTime={setProcessingTime}
                        />
                      </div>
                      <div className="col-span-1 lg:col-span-2">
                        <ResultCard
                          result={result}
                          isLoading={isLoading}
                          processingTime={processingTime}
                        />
                      </div>
                    </div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </div>
        {isAuthenticated && <ChatWidget />}
        <div>
          <Footer />
        </div>
      </div>
      <Toaster position="top-center" richColors />
      <ZendeskWrapper />
    </>
  );
}

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const isDark =
      document.documentElement.classList.contains("dark") || prefersDark;
    setIsDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  useEffect(() => {
    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setIsDarkMode(isDark);
    };

    const observer = new MutationObserver(handleThemeChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <AppContent isDarkMode={isDarkMode} />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}
