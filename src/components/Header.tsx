import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { Info, LogOut } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import { useAuth } from "@/lib/contexts/AuthContext";
import ThemeToggle from "./ThemeToggle";
import DesignGuidelinesDialog from "./DesignGuidelinesDialog";

export default function Header({
  setRunTour,
}: {
  setRunTour: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, logout } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);

  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  const startTour = () => {
    setRunTour(true);
  };

  useEffect(() => {
    const currentTheme = document.documentElement.classList.contains("dark");
    setIsDarkMode(currentTheme);
  }, []);

  return (
    <header className="flex justify-between items-center mb-8">
      <div className="flex items-center gap-2">
        <img
          src="/hauska-io-black.svg"
          alt="Hauska Design API"
          className="w-40 sm:w-48 dark:hidden hidden md:block"
        />
        <img
          src="/hauska-io-white.svg"
          alt="Hauska Design API"
          className="w-40 sm:w-48 hidden md:block"
        />
        <img
          src="/hauska-dark.svg"
          alt="Hauska Design API"
          className="w-8 dark:hidden block md:hidden"
        />
        <img
          src="/hauska-white.svg"
          alt="Hauska Design API"
          className="w-8 block md:hidden"
        />
      </div>
      <div className="flex items-center gap-2 header-buttons">
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <ThemeToggle
                isDarkMode={isDarkMode}
                setIsDarkMode={setIsDarkMode}
              />
            </div>
          </TooltipTrigger>
          <TooltipContent className="w-[145px]">
            <p className="text-sm">
              {document.documentElement.classList.contains("dark")
                ? "Toggle Light Mode"
                : "Toggle Dark Mode"}
            </p>
          </TooltipContent>
        </Tooltip>

        {!isAuthenticated && !isAuthPage && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/login")}>
              Log In
            </Button>
            <Button onClick={() => navigate("/register")}>Sign Up</Button>
          </div>
        )}

        {isAuthenticated && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 border hover:bg-muted-foreground/5 transition-colors w-10 h-full"
                  onClick={startTour}
                >
                  <Info />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="w-[164px]">
                <p className="text-sm">Play Onboarding Tour</p>
              </TooltipContent>
            </Tooltip>
            <DesignGuidelinesDialog />

            <Button
              variant="outline"
              onClick={logout}
              className="hover:border-red-400 hover:!text-red-400"
            >
              <LogOut />
              Logout
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
