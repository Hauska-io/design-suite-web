import ThemeToggle from "./ThemeToggle";
import { Button } from "./ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";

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
          src="/hauska-dark.svg"
          alt="Hauska Design API"
          className="w-10 h-10 sm:w-14 sm:h-14 dark:hidden"
        />
        <img
          src="/hauska-white.svg"
          alt="Hauska Design API"
          className="w-10 h-10 sm:w-14 sm:h-14 hidden dark:block"
        />
        <h1 className="block sm:hidden text-2xl  font-bold text-black dark:text-white">
          Hauska
        </h1>
        <div className="hidden sm:block">
          <h1 className="text-2xl md:text-3xl font-bold text-black dark:text-white">
            Hauska Design API
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Transform Your Designs with AI
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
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
          <Button
            variant="outline"
            className="flex items-center gap-2 hover:bg-accent hover:text-accent-foreground transition-colors"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        )}
      </div>
    </header>
  );
}
