import { useState } from "react";
import Header from "./components/header";
import UploadCard from "./components/UploadCard";
import ResultCard from "./components/ResultCard";

export default function App() {
  const [result] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased transition-colors">
      <div className="geometric-bg fixed inset-0 pointer-events-none" />
      <div className="relative">
        <div className="container mx-auto px-4 py-8">
          <Header />
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-1">
              <UploadCard setIsLoading={setIsLoading} />
            </div>
            <div className="col-span-2">
              <ResultCard result={result} isLoading={isLoading} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
