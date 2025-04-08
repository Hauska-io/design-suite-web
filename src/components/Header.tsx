import ThemeToggle from "./ThemeToggle";
import { Button } from "./ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

export default function Header({
  isAuthenticated,
  setIsAuthenticated,
}: {
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  return (
    <header className="flex justify-between items-center mb-8">
      <div className="flex items-center gap-2">
        <img
          src="/hauska-dark.svg"
          alt="Hauska Design API"
          className="w-14 h-14 dark:hidden"
        />
        <img
          src="/hauska-white.svg"
          alt="Hauska Design API"
          className="w-14 h-14 hidden dark:block"
        />
        <div>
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
            onClick={() => {
              setIsAuthenticated(false);
              navigate("/login");
            }}
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        )}
      </div>
    </header>
  );
}
