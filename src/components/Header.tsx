import ThemeToggle from "./ThemeToggle";
import { Button } from "./ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";
import { DesignGuidelinesDialog } from "./DesignGuidelinesDialog";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="flex justify-between items-center mb-8">
      <div className="flex items-center gap-2">
        <img
          src="/hauska-io-dark.png"
          alt="Hauska Design API"
          className="w-40 sm:w-48 dark:hidden"
        />
        <img
          src="/hauska-io-white.png"
          alt="Hauska Design API"
          className="w-40 sm:w-48 hidden dark:block"
        />
        {/* <h1 className="block sm:hidden text-2xl  font-bold text-black dark:text-white">
          Hauska
        </h1>
        <div className="hidden sm:block">
          <h1 className="text-2xl md:text-3xl font-bold text-black dark:text-white">
            Hauska Design API
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Transform Your Designs with AI
          </p>
        </div> */}
      </div>
      <div className="flex items-center gap-2 header-buttons">
        <ThemeToggle />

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
            <DesignGuidelinesDialog />
            <Button
              variant="outline"
              className="flex items-center gap-2 border hover:bg-muted-foreground/5 transition-colors text-red-500"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
