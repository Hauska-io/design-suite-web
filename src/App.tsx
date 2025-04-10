import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useState } from "react";
import Header from "./components/Header";
import UploadCard from "./components/UploadCard";
import ResultCard from "./components/ResultCard";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ChatWidget } from "./components/ChatWidget";
import ConstellationCanvas from "./components/ConstellationCanvas";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "./lib/contexts/AuthContext";

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [result, setResult] = useState<{
    inputImageUrl: string;
    resultImageUrl: string;
    status: "starting" | "processing" | "success";
  } | null>(null);
  const [processingTime, setProcessingTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <ConstellationCanvas />
      <div className="relative">
        <div className="container mx-auto px-4 py-8">
          <Header />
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
                isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />
              }
            />
            <Route
              path="/"
              element={
                !isAuthenticated ? (
                  <Navigate to="/login" replace />
                ) : (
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
                )
              }
            />
          </Routes>
        </div>
      </div>
      {isAuthenticated && <ChatWidget />}
      <Toaster position="top-right" richColors duration={3000} />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
