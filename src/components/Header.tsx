import ThemeToggle from "./ThemeToggle";
import { Button } from "./ui/button";

export default function Header() {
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
        <Button>Login</Button>
      </div>
    </header>
  );
}
