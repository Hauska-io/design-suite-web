import ThemeToggle from "./ThemeToggle";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";

export default function Header({
  isAuthenticated,
  setIsAuthenticated,
}: {
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
}) {
  const navigate = useNavigate();

  return (
    <header className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-black dark:text-white">
          Hauska Design API
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Transform Your Designs with AI
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {!isAuthenticated && (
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
            onClick={() => {
              setIsAuthenticated(false);
              navigate("/login");
            }}
          >
            Log Out
          </Button>
        )}
      </div>
    </header>
  );
}
