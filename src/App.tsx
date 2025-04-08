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

export default function App() {
  const [result, setResult] = useState<{
    inputImageUrl: string;
    resultImageUrl: string;
    status: "starting" | "processing" | "success";
  } | null>(null);
  const [processingTime, setProcessingTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <div className="relative min-h-screen">
        <ConstellationCanvas />
        <div className="relative">
          <div className="container mx-auto px-4 py-8">
            <Header
              isAuthenticated={isAuthenticated}
              setIsAuthenticated={setIsAuthenticated}
            />
            <Routes>
              <Route
                path="/login"
                element={
                  isAuthenticated ? (
                    <Navigate to="/" replace />
                  ) : (
                    <LoginPage setIsAuthenticated={setIsAuthenticated} />
                  )
                }
              />
              <Route
                path="/register"
                element={
                  isAuthenticated ? (
                    <Navigate to="/" replace />
                  ) : (
                    <RegisterPage setIsAuthenticated={setIsAuthenticated} />
                  )
                }
              />
              <Route
                path="/"
                element={
                  !isAuthenticated ? (
                    <Navigate to="/login" replace />
                  ) : (
                    <div className="grid grid-cols-3 gap-6">
                      <div className="col-span-1">
                        <UploadCard
                          isLoading={isLoading}
                          setIsLoading={setIsLoading}
                          setResult={setResult}
                          result={result}
                          setProcessingTime={setProcessingTime}
                        />
                      </div>
                      <div className="col-span-2">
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
        <Toaster position="bottom-right" richColors />
      </div>
    </Router>
  );
}
